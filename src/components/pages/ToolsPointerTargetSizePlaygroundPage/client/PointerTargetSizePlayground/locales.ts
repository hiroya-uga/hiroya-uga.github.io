import { Lang } from '@/types/lang';

export const pointerTargetSizePlaygroundLocales = {
  ja: {
    sizeLabel: 'サイズ',
    gapLabel: 'gap',
    roundedLabel: '角丸',
    countLabel: 'ボタン数',
    pxSuffix: '（px）',
    devicePixelLabel: 'デバイスピクセル',
    criteriaListLabel: 'ガイドライン適合',
    wcagMinimumRequirement: (size: number) =>
      `${size}×${size} CSS px 以上（例外：満たさない場合、中心から直径 ${size}px の円同士が重ならないこと）`,
    wcagMinimumPassedBySpacing: '（例外）',
    wcagEnhancedRequirement: '44×44 CSS px 以上',
    appleRequirement: '44×44pt 以上',
    materialRequirement: '48×48dp 以上',
    spacingCircleLabel: (size: number) => `直径 ${size}px の円を表示する`,
    randomModeLabel: 'ポインティングデバイス用ランダム表示',
    score: (hit: number, miss: number) => `押せた ${hit} / 外した ${miss}`,
    resetButton: 'リセット',
  },
  en: {
    sizeLabel: 'Size',
    gapLabel: 'Gap',
    roundedLabel: 'Radius',
    countLabel: 'Buttons',
    pxSuffix: ' (px)',
    devicePixelLabel: 'Device pixels',
    criteriaListLabel: 'Guideline conformance',
    wcagMinimumRequirement: (size: number) =>
      `At least ${size}×${size} CSS px (exception: if not met, ${size}px diameter circles centered on each target must not overlap)`,
    wcagMinimumPassedBySpacing: ' (exception)',
    wcagEnhancedRequirement: 'At least 44×44 CSS px',
    appleRequirement: 'At least 44×44pt',
    materialRequirement: 'At least 48×48dp',
    spacingCircleLabel: (size: number) => `Show ${size}px diameter circles`,
    randomModeLabel: 'Random position for pointing devices',
    score: (hit: number, miss: number) => `Tapped ${hit} / Missed ${miss}`,
    resetButton: 'Reset',
  },
} satisfies Record<Lang, unknown>;
