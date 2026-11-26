'use client';

import { type CSSProperties, useId, useRef, useState, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

import clsx from 'clsx';

import { ClearButton } from '@/components/ui/buttons/ClearButton';
import { Toast } from '@/components/ui/dialogs/Toast';
import { Switch } from '@/components/ui/forms';
import { Heading } from '@/components/ui/headings/Heading';
import { useAchievement } from '@/hooks/use-achievement';
import { Lang } from '@/types/lang';

import { pointerTargetSizePlaygroundLocales as i18n } from './locales';

const SIZE_RANGE = { min: 4, max: 96 } as const;
const GAP_RANGE = { min: 0, max: 48 } as const;
const ROUNDED_RANGE = { min: 0, max: 48 } as const;
const COUNT_RANGE = { min: 1, max: 30 } as const;

/** WCAG 2.5.8 の spacing 例外で使う円の直径 */
const WCAG_MINIMUM_SIZE = 24;

/** ランダム表示で実績解除に必要な、ポインティングデバイスでの連続成功回数 */
const ACHIEVEMENT_STREAK = 10;

const subscribeWindowFocus = (callback: () => void) => {
  window.addEventListener('focus', callback);

  return () => {
    window.removeEventListener('focus', callback);
  };
};

const subscribeDevicePixelRatio = (callback: () => void) => {
  let mediaQueryList: MediaQueryList;

  const handleChange = () => {
    mediaQueryList.removeEventListener('change', handleChange);
    listen();
    callback();
  };

  // 現在の値に一致するクエリしか作れないため、変化のたびに張り直す
  const listen = () => {
    mediaQueryList = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    mediaQueryList.addEventListener('change', handleChange);
  };

  listen();

  return () => {
    mediaQueryList.removeEventListener('change', handleChange);
  };
};

const getRootFontSize = () => Number.parseFloat(getComputedStyle(document.documentElement).fontSize);

const getDevicePixelRatio = () => window.devicePixelRatio;

const clamp = ({ value, min, max }: { value: number; min: number; max: number }) => {
  if (Number.isNaN(value)) {
    return min;
  }

  return Math.min(Math.max(value, min), max);
};

const formatNumber = (value: number) => {
  return String(Math.round(value * 100) / 100);
};

interface RangeControlProps {
  label: string;
  numberLabel: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  disabled?: boolean;
  onChange: (value: number) => void;
}

const RangeControl = ({
  label,
  numberLabel,
  value,
  min,
  max,
  unit,
  disabled = false,
  onChange,
}: Readonly<RangeControlProps>) => {
  const id = useId();
  // 入力途中の文字列。即座に clamp すると、最小値未満の桁から打ち始める値（size の 12 など）を入力できない
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <>
      <label htmlFor={id} className="text-sm font-bold">
        {label}
      </label>
      <input
        type="range"
        id={id}
        value={value}
        min={min}
        max={max}
        disabled={disabled}
        className="block h-11 w-full disabled:opacity-50"
        onChange={({ currentTarget }) => {
          onChange(Number(currentTarget.value));
        }}
      />
      <span className="border-secondary bg-textfield focus-within:focus-ring has-disabled:opacity-50 flex items-center rounded border pr-2 outline-offset-4">
        <input
          type="number"
          aria-label={numberLabel}
          value={draft ?? String(value)}
          min={min}
          max={max}
          disabled={disabled}
          className="outline-hidden block w-full py-1 text-right text-base shadow-none"
          onChange={({ currentTarget }) => {
            const nextValue = Number(currentTarget.value);

            setDraft(currentTarget.value);

            if (currentTarget.value !== '' && min <= nextValue && nextValue <= max) {
              onChange(nextValue);
            }
          }}
          onBlur={() => {
            if (draft === null) {
              return;
            }

            onChange(clamp({ value: Number(draft), min, max }));
            setDraft(null);
          }}
        />
        {unit !== undefined && (
          <span aria-hidden="true" className="text-secondary px-1 text-sm">
            {unit}
          </span>
        )}
      </span>
    </>
  );
};

export const PointerTargetSizePlayground = ({ lang }: { lang: Lang }) => {
  const t = i18n[lang];
  const id = useId();

  const [size, setSize] = useState(48);
  const [gap, setGap] = useState(8);
  const [rounded, setRounded] = useState(4);
  const [count, setCount] = useState(1);
  const [shouldShowSpacingCircle, setShouldShowSpacingCircle] = useState(false);
  const [isRandomMode, setIsRandomMode] = useState(false);
  // 0〜1 の比率で持ち、コンテナの幅が transition 中でも領域内に収まるようにする
  const [randomPosition, setRandomPosition] = useState({ x: 0.5, y: 0.5 });
  const [hitCount, setHitCount] = useState(0);
  const [missCount, setMissCount] = useState(0);
  const [lastHitIndex, setLastHitIndex] = useState<number | null>(null);

  const buttonsContainerRef = useRef<HTMLDivElement>(null);
  const pointerStreakRef = useRef(0);

  const { toastProps: achievementToastProps, unlock } = useAchievement();

  const rootFontSize = useSyncExternalStore(subscribeWindowFocus, getRootFontSize, () => 16);
  const devicePixelRatio = useSyncExternalStore(subscribeDevicePixelRatio, getDevicePixelRatio, () => 1);

  const conversions = [
    { label: 'CSS px', value: `${size}px` },
    {
      label: t.devicePixelLabel,
      value: `= ${formatNumber(size * devicePixelRatio)}px`,
      note: `devicePixelRatio: ${formatNumber(devicePixelRatio)}`,
    },
    { label: 'rem', value: `= ${formatNumber(size / rootFontSize)}rem`, note: `1rem = ${rootFontSize}px` },
    { label: 'dp (Android)', value: `≈ ${size}dp` },
    { label: 'pt (iOS)', value: `≈ ${size}pt` },
  ];

  // 隣接するターゲットがなければ、サイズにかかわらず spacing 例外を満たす
  const isWcagMinimumSpacingPassed = count === 1 || isRandomMode || WCAG_MINIMUM_SIZE <= size + gap;

  const criteria = [
    {
      name: 'WCAG 2.2 SC 2.5.8 Target Size (Minimum)',
      href: 'https://www.w3.org/TR/WCAG22/#target-size-minimum',
      level: 'AA',
      requirement: t.wcagMinimumRequirement(WCAG_MINIMUM_SIZE),
      isPassed: WCAG_MINIMUM_SIZE <= size || isWcagMinimumSpacingPassed,
      detail: size < WCAG_MINIMUM_SIZE && isWcagMinimumSpacingPassed ? t.wcagMinimumPassedBySpacing : undefined,
    },
    {
      name: 'WCAG 2.2 SC 2.5.5 Target Size (Enhanced)',
      href: 'https://www.w3.org/TR/WCAG22/#target-size-enhanced',
      level: 'AAA',
      requirement: t.wcagEnhancedRequirement,
      isPassed: 44 <= size,
    },
    {
      name: 'Apple Human Interface Guidelines',
      href: 'https://developer.apple.com/design/human-interface-guidelines/accessibility',
      level: 'Guideline',
      requirement: t.appleRequirement,
      isPassed: 44 <= size,
    },
    {
      name: 'Material Design',
      href: 'https://m3.material.io/foundations/designing/structure',
      level: 'Guideline',
      requirement: t.materialRequirement,
      isPassed: 48 <= size,
    },
  ];

  const targetIndexes = Array.from({ length: isRandomMode ? 1 : count }, (_, index) => index);

  return (
    <>
      <div
        className={clsx([
          'max-w-content-narrow bg-secondary border-secondary w640:px-16PX p-8PX mx-auto grid gap-y-1 rounded-md border',
          isRandomMode === false && 'shadow-sticky sticky bottom-2 top-2 z-10',
        ])}
      >
        <p>
          <Switch
            label={t.spacingCircleLabel(WCAG_MINIMUM_SIZE)}
            checked={shouldShowSpacingCircle}
            onClick={() => setShouldShowSpacingCircle(shouldShowSpacingCircle === false)}
          />
        </p>
        <div className="grid grid-cols-[auto_1fr_4rem] grid-rows-3 items-center gap-x-3">
          <div className="col-span-3 grid grid-cols-subgrid items-center">
            <RangeControl
              label={t.gapLabel}
              numberLabel={`${t.gapLabel}${t.pxSuffix}`}
              value={gap}
              {...GAP_RANGE}
              unit="px"
              disabled={isRandomMode}
              onChange={setGap}
            />
          </div>
          <div className="col-span-3 grid grid-cols-subgrid items-center">
            <RangeControl
              label={t.sizeLabel}
              numberLabel={`${t.sizeLabel}${t.pxSuffix}`}
              value={size}
              {...SIZE_RANGE}
              unit="px"
              onChange={setSize}
            />
          </div>
          <div className="col-span-3 grid grid-cols-subgrid items-center">
            <RangeControl
              label={t.roundedLabel}
              numberLabel={`${t.roundedLabel}${t.pxSuffix}`}
              value={rounded}
              {...ROUNDED_RANGE}
              unit="px"
              onChange={setRounded}
            />
          </div>
        </div>
      </div>

      <div className="gap-x-12PX max-w-content-narrow mx-auto mt-2 flex flex-wrap justify-end gap-y-2">
        <div className="grid grow grid-cols-[auto_1fr_4rem] items-center gap-x-3">
          <RangeControl
            label={t.countLabel}
            numberLabel={t.countLabel}
            value={isRandomMode ? 1 : count}
            {...COUNT_RANGE}
            disabled={isRandomMode}
            onChange={(value) => {
              setCount(value);
              setLastHitIndex(null);
            }}
          />
        </div>

        <div className="gap-x-12PX ml-auto flex w-fit items-center">
          <p className="font-mono text-sm" role="status">
            {t.score(hitCount, missCount)}
          </p>
          <ClearButton
            size="small"
            onClick={() => {
              setHitCount(0);
              setMissCount(0);
              setLastHitIndex(null);
              pointerStreakRef.current = 0;
            }}
          >
            {t.resetButton}
          </ClearButton>
        </div>
      </div>

      <div
        ref={buttonsContainerRef}
        className={clsx([
          'bg-secondary p-24PX gap-(--x-gap) relative mx-auto mt-2 flex touch-manipulation flex-wrap content-center justify-center rounded-md transition-[max-width,min-height] motion-reduce:transition-none',
          isRandomMode ? 'min-h-[80dvh] max-w-full cursor-crosshair' : 'max-w-content-narrow min-h-[20vh]',
        ])}
        style={
          {
            '--x-size': `${size}px`,
            '--x-gap': `${gap}px`,
            '--x-rounded': `${rounded}px`,
            '--x-random-x': randomPosition.x,
            '--x-random-y': randomPosition.y,
          } as CSSProperties
        }
        onTransitionEnd={({ target, currentTarget, propertyName }) => {
          // transition 中に scrollIntoView すると高さが伸びきる前の位置で中央揃えされるため、伸びきってから実行する
          if (target !== currentTarget || propertyName !== 'min-height' || isRandomMode === false) {
            return;
          }

          currentTarget.scrollIntoView({
            block: 'center',
            behavior: 'smooth',
          });
        }}
        onClick={({ target, currentTarget }) => {
          // ボタン間の隙間（＝コンテナ自身）を押したときだけミスとして数える
          if (target === currentTarget) {
            setLastHitIndex(null);
            setMissCount((count) => count + 1);
            pointerStreakRef.current = 0;

            if (isRandomMode) {
              setRandomPosition({ x: Math.random(), y: Math.random() });
            }
          }
        }}
      >
        {targetIndexes.map((index) => {
          return (
            <button
              key={index}
              type="button"
              className={clsx([
                'border-secondary text-primary size-(--x-size) transition-filter rounded-(--x-rounded) grid shrink-0 cursor-[inherit] place-items-center border text-[min(0.75rem,calc(var(--x-size)/2))] leading-none',
                lastHitIndex === index && 'invert-100',
                // コンテナの padding（24px）の内側に収める
                isRandomMode
                  ? 'absolute left-[calc(24px+(100%-48px-var(--x-size))*var(--x-random-x))] top-[calc(24px+(100%-48px-var(--x-size))*var(--x-random-y))]'
                  : 'relative',
                'bg-panel-primary hover:bg-panel-primary-hover',
                shouldShowSpacingCircle &&
                  'after:size-24PX after:border-accent after:pointer-events-none after:absolute after:left-1/2 after:top-1/2 after:-translate-x-1/2 after:-translate-y-1/2 after:rounded-full after:border',
              ])}
              onClick={(e) => {
                e.stopPropagation();

                if (isRandomMode === false) {
                  setHitCount((count) => count + 1);
                  setLastHitIndex(index);
                  return;
                }

                // キーボード操作の click は detail が 0 になる
                const isPointerClick = e.detail !== 0;

                if (isPointerClick) {
                  pointerStreakRef.current = pointerStreakRef.current + 1;
                  setHitCount((count) => count + 1);

                  if (ACHIEVEMENT_STREAK <= pointerStreakRef.current) {
                    unlock('center-the-target-and-switch');
                  }

                  setRandomPosition({ x: Math.random(), y: Math.random() });
                } else {
                  pointerStreakRef.current = 0;
                }
              }}
            >
              <span className="block max-w-full overflow-hidden">{index + 1}</span>
            </button>
          );
        })}
      </div>

      <p
        className={clsx([
          'mx-auto mt-2 flex justify-end transition-[max-width] motion-reduce:transition-none',
          isRandomMode ? 'max-w-full' : 'max-w-content-narrow',
        ])}
      >
        <Switch
          label={t.randomModeLabel}
          checked={isRandomMode}
          onClick={() => {
            const isTransitionDisabled = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

            pointerStreakRef.current = 0;

            // scrollIntoView の前に DOM の状態を確定させる
            flushSync(() => {
              setIsRandomMode(isRandomMode === false);
              setRandomPosition({ x: 0.5, y: 0.5 });
              setLastHitIndex(null);
            });

            if (isRandomMode === false && isTransitionDisabled) {
              buttonsContainerRef.current?.scrollIntoView({ block: 'center' });
            }
          }}
        />
      </p>

      <section className="max-w-content-narrow mx-auto mt-16" aria-labelledby={`${id}-criteria`}>
        <Heading level={2} id={`${id}-criteria`}>
          Result
        </Heading>
        <dl className="w640:grid-cols-5 gap-8PX grid grid-cols-2">
          {conversions.map(({ label, value, note }, index) => {
            return (
              <div
                key={label}
                className={clsx(['bg-secondary p-8PX pb-10PX rounded-md', index === 0 && 'w640:col-span-1 col-span-2'])}
              >
                <dt className="text-secondary text-xs font-bold">{label}</dt>
                <dd className="pl-6PX">
                  <div className="font-mono text-lg">{value}</div>
                  {note !== undefined && <div className="text-secondary text-2xs wrap-anywhere">{note}</div>}
                </dd>
              </div>
            );
          })}
        </dl>

        <ul className="mt-2 grid gap-2" aria-label={t.criteriaListLabel}>
          {criteria.map(({ name, href, level, requirement, isPassed, detail }) => {
            return (
              <li
                key={name}
                className="bg-secondary w640:grid-cols-[1fr_auto] grid items-center gap-x-4 gap-y-1 rounded-md p-2"
              >
                <div>
                  <p className="text-sm font-bold">
                    <a href={href}>{name}</a> <span className="text-secondary text-xs font-normal">({level})</span>
                  </p>
                  <p className="text-secondary text-xs">{requirement}</p>
                </div>
                <p className="text-sm font-bold">
                  {isPassed ? '✅ Pass' : '❌ Fail'}
                  {detail !== undefined && <span className="text-xs font-normal">{detail}</span>}
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      <Toast {...achievementToastProps} />
    </>
  );
};
