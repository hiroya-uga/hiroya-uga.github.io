'use client';

import { Picture } from '@/components/ui/features/Picture';
import { LoadingIcon } from '@/components/ui/media/LoadingIcon';
import { SvgIcon } from '@/components/ui/media/SvgIcon';
import { usePortal } from '@/hooks/use-portal';
import { formattedDateString, getDotDateString, getIsoDateString } from '@/utils/formatter';
import clsx from 'clsx';
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { IMAGE_MODAL_VIEW_TRANSITION_NAME } from './utils';

interface ImageData {
  src: string;
  alt: string;
  caption: string;
  description: string;
  date: Date;
  width: number;
  height: number;
}

interface Props {
  images: ImageData[];
  currentIndex: number;
  handleClose: () => void;
  handleNavigate: (index: number) => void;
}

export const ImageViewModal = ({ images, currentIndex, handleClose, handleNavigate }: Readonly<Props>) => {
  const id = useId();

  const dialogRef = useRef<HTMLDialogElement>(null);
  const photo = images[currentIndex];
  const total = images.length;

  const { renderDialog } = usePortal();

  useEffect(() => {
    document.documentElement.dataset.modal = 'open';
    dialogRef.current?.showModal();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        handleNavigate((currentIndex - 1 + total) % total);
      } else if (e.key === 'ArrowRight') {
        handleNavigate((currentIndex + 1) % total);
      }
    };
    globalThis.window.addEventListener('keydown', handleKeyDown);
    return () => globalThis.window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, total, handleNavigate]);

  const [loadedSrcset, setLoadedSrcset] = useState<ReadonlySet<string>>(() => new Set());
  const isLoading = !loadedSrcset.has(photo.src);

  return renderDialog(
    <dialog
      ref={dialogRef}
      aria-label="画像ビューア"
      aria-modal="true"
      closedby="closerequest"
      className="w640:grid-rows-[min-content_1fr_min-content] gap-y-12PX fixed inset-0 m-0 grid h-dvh max-h-none w-dvw max-w-none grid-rows-[auto_1fr_auto] p-0 backdrop:opacity-0 dark:bg-black dark:text-white"
      onClick={(e) => {
        // dialog要素が全画面を覆い尽くすのでユーザは backdrop に触れないため onClick イベントハンドラを用意する。
        e.preventDefault();
        handleClose();
      }}
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
    >
      <div className="px-8PX pt-12PX grid grid-cols-[1fr_auto] items-center">
        <p
          aria-hidden="true"
          className="w640:px-8PX pointer-events-none text-sm text-[#585858] dark:text-[#b3b3b3]"
          onClick={(e) => e.stopPropagation()}
        >
          <span className="pointer-events-auto font-mono">{`[${String(currentIndex + 1).padStart(2, '0')}/${total}] `}</span>
          <span className="w640:inline-block pointer-events-auto block w-fit tabular-nums">{` ${getDotDateString(photo.date)} ${photo.caption}`}</span>
        </p>
        <p>
          <button
            // closedby=any の代替目的で dialog 要素全域に onClick で閉じるようになっている。
            // この閉じるボタンは dialog 要素へのバブリングで動作するため onClick は不要。
            type="button"
            className="transition-bg bg-panel-primary hover:bg-panel-primary-hover size-40PX grid place-items-center rounded-full"
            aria-label="閉じる"
          >
            <span className="size-16PX relative block">
              <SvgIcon name="cross" alt="" />
            </span>
          </button>
        </p>
      </div>

      <div className="gap-x-8PX px-8PX w640:grid-cols-[auto_1fr_auto] gap-8PX w640:grid-rows-1 grid min-h-0 grid-cols-2 grid-rows-[1fr_48PX] items-center">
        <p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleNavigate((currentIndex - 1 + total) % total);
            }}
            className="transition-bg bg-panel-primary hover:bg-panel-primary-hover size-48PX ml-auto grid select-none place-items-center rounded-full"
          >
            <span className="size-20PX relative block">
              <SvgIcon name="arrow2-right" alt="前の画像" className="size-20PX rotate-z-180" />
            </span>
          </button>
        </p>

        <p className="w640:col-start-2 w640:col-end-3 relative col-span-2 row-start-1">
          <span
            className={clsx([
              'absolute inset-0 z-0 grid place-items-center transition-opacity',
              isLoading === false && 'opacity-0',
            ])}
            aria-hidden={isLoading ? undefined : 'true'}
          >
            <LoadingIcon />
          </span>
          <Picture
            key={photo.src}
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            priority
            className={clsx([
              // 幅は「表示領域 / 高さに収まる幅 / 原寸」の最小値。枠が写真と同じ比率になるので object-fit の余白が出ない。
              // max-h は付けない。幅が確定している img に max-h だけ効くと、比率が崩れる。
              'relative mx-auto h-auto w-[min(100%,calc((100dvh-12rem)*var(--ratio)),var(--native-width)/2)] transition-opacity duration-300',
              // Picture 側の data-image-status による opacity は base レイヤーなので、ここで上書きして状態を一本化する。
              isLoading ? 'opacity-0' : 'opacity-100',
            ])}
            style={
              {
                viewTransitionName: IMAGE_MODAL_VIEW_TRANSITION_NAME,
                '--ratio': photo.width / photo.height,
                '--native-width': `${photo.width}px`,
              } as CSSProperties
            }
            aria-describedby={['summary', 'description'].map((key) => `${id}-${key}`).join(' ')}
            onClick={(e: React.MouseEvent<HTMLImageElement>) => e.stopPropagation()}
            onLoad={() => setLoadedSrcset((prev) => (prev.has(photo.src) ? prev : new Set(prev).add(photo.src)))}
          />
        </p>

        <p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleNavigate((currentIndex + 1) % total);
            }}
            className="transition-bg bg-panel-primary hover:bg-panel-primary-hover size-48PX grid select-none place-items-center rounded-full"
          >
            <span className="size-20PX relative block">
              <SvgIcon name="arrow2-right" alt="次の画像" />
            </span>
          </button>
        </p>
      </div>

      <div
        className="px-8PX w640:min-h-64PX pb-8PX w640:items-start w640:text-sm grid items-end text-center text-xs text-black dark:text-white"
        aria-live="polite"
        aria-atomic="true"
        id={id}
      >
        <div className="pointer-events-none" onClick={(e: React.MouseEvent<HTMLDivElement>) => e.stopPropagation()}>
          <p className="sr-only" id={`${id}-summary`}>
            {`${total}枚中${currentIndex + 1}枚目 `}
            <time dateTime={getIsoDateString(photo.date)}>{formattedDateString(photo.date)}</time>
            {` ${photo.caption}`}
          </p>
          <p
            className="w640:block pointer-events-auto mx-auto grid min-h-[2lh] w-fit items-end"
            id={`${id}-description`}
          >
            {photo.description}
          </p>
        </div>
      </div>
    </dialog>,
  );
};
