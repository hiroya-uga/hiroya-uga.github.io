'use client';

import clsx from 'clsx';

import { Heading } from '@/components/ui/headings/Heading';
import { getFilterId, SIMULATIONS } from '../constants';
import { SAMPLES } from '../samples';

type Simulation = (typeof SIMULATIONS)[number];

// width は auto との間で補間されないため、max-width を切り替えてアニメーションさせる
const WIDTH_STYLE = 'mx-auto w-full max-w-full motion-reduce:transition-none';

interface Props {
  sample: (typeof SAMPLES)[number];
  activeSimulations: Simulation[];
  caption: string;
  isImproved: boolean;
}

export const SampleContent = ({ sample, activeSimulations, caption, isImproved }: Readonly<Props>) => {
  const variant = isImproved ? sample.improved : sample.original;
  const hasSimulation = 0 < activeSimulations.length;
  const filter = hasSimulation
    ? activeSimulations.map((simulation) => `url(#${getFilterId(simulation.id)})`).join(' ')
    : undefined;

  return (
    // グリッドでは margin が相殺されず積み重なるため、サンプル内の余白は gap だけで取る
    // 親のグリッドの列を subgrid で引き継ぎ、サンプル内の要素も中央の列と全幅を使い分けられるようにする
    <>
      <div
        className={clsx([WIDTH_STYLE, 'transition-[max-width]', hasSimulation === false && 'w640:max-w-1/2 delay-300'])}
      >
        <Heading level={2} keepUseMarginTop>
          {sample.title}
        </Heading>
      </div>

      {/* 親のグリッドでは中央の列に置かれるため、両端の列まで広げる */}
      <div
        className={clsx([
          'mt-paragraph w640:grid-rows-1 grid',
          WIDTH_STYLE,
          'transition-[max-width,grid-template-columns,grid-template-rows,gap]',
          // 列数が変わると補間されないため常に2トラックにし、右（狭い画面では下）のトラックを 0fr から広げる
          hasSimulation
            ? 'w640:grid-cols-[1fr_1fr] grid-rows-[1fr_1fr] gap-4'
            : 'w640:grid-cols-[1fr_0fr] w640:max-w-1/2 grid-rows-[1fr_0fr] gap-0 delay-300',
        ])}
      >
        <figure>
          <figcaption className="text-secondary mb-1 text-sm font-bold">
            {isImproved ? '改善例' : 'よくない例'}
          </figcaption>
          <div className="border-secondary overflow-hidden rounded-md border">{variant.content}</div>
        </figure>

        {/* トラックが 0 の間も描画しておく。overflow を隠して auto の最小サイズを 0 にし、invisible で読み上げとフォーカスから外す */}
        <figure
          className={clsx([
            // 幅 0 で折り返した中身が行を高くしないよう、自分の大きさを中身から決めさせず左の figure の高さに揃える
            'transition-fade min-h-0 min-w-0 overflow-hidden contain-size motion-reduce:transition-none',
            // visibility も補間対象にし、閉じるときはフェードアウトし終えてから hidden にする
            hasSimulation ? 'visible opacity-100 delay-300' : 'invisible opacity-0',
          ])}
        >
          <figcaption className="text-secondary mb-1 text-sm font-bold">
            {isImproved ? `改善例：${caption}` : `${caption}`}
          </figcaption>
          <div aria-hidden="true" className="border-secondary overflow-hidden rounded-md border" style={{ filter }}>
            {variant.content}
          </div>
        </figure>
      </div>

      <div
        className={clsx([
          'mt-paragraph px-2PX transition-[max-width]',
          WIDTH_STYLE,
          hasSimulation === false && 'w640:max-w-1/2 delay-300',
        ])}
      >
        <div
          className={clsx([
            // height: auto は補間できないため、grid の行を 0fr ⇔ 1fr で切り替えて高さを動かす
            'grid transition-[grid-template-rows,margin-top,opacity,visibility] motion-reduce:transition-none',
            isImproved ? 'invisible grid-rows-[0fr] opacity-0' : 'mt-paragraph visible grid-rows-[1fr] opacity-100',
          ])}
        >
          <div className="min-h-0 overflow-hidden">
            {sample.descriptions.map((description) => {
              return <p key={description}>{description}</p>;
            })}
          </div>
        </div>

        <div
          className={clsx([
            isImproved || 'mt-paragraph',
            'p-8PX bg-success w640:grid w640:grid-cols-[auto_1fr] rounded-sm transition-[margin-top]',
          ])}
        >
          <h3 className="font-bold">改善ポイント：</h3>
          <div>
            {sample.solutions.map((solution) => {
              return <p key={solution}>{solution}</p>;
            })}
          </div>
        </div>
      </div>
    </>
  );
};
