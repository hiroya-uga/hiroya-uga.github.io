/**
 * Chrome DevTools の「Emulate vision deficiencies」と同じフィルター定義。
 * 値は Chromium の third_party/blink/renderer/core/css/vision_deficiency.cc から転記している。
 * 色覚の行列は Machado, Oliveira, Fernandes (2009) の severity 1.0。
 */
export const SIMULATIONS = [
  {
    id: 'protanopia',
    kind: 'color',
    label: '1型2色覚',
    chromeLabel: 'Protanopia - no red',
    filter: {
      type: 'matrix',
      values: '0.152 1.053 -0.205 0 0 0.115 0.786 0.099 0 0 -0.004 -0.048 1.052 0 0 0 0 0 1 0',
    },
  },
  {
    id: 'deuteranopia',
    kind: 'color',
    label: '2型2色覚',
    chromeLabel: 'Deuteranopia - no green',
    filter: {
      type: 'matrix',
      values: '0.367 0.861 -0.228 0 0 0.280 0.673 0.047 0 0 -0.012 0.043 0.969 0 0 0 0 0 1 0',
    },
  },
  {
    id: 'tritanopia',
    kind: 'color',
    label: '3型2色覚',
    chromeLabel: 'Tritanopia - no blue',
    filter: {
      type: 'matrix',
      values: '1.256 -0.077 -0.179 0 0 -0.078 0.931 0.148 0 0 0.005 0.691 0.304 0 0 0 0 0 1 0',
    },
  },
  {
    id: 'achromatopsia',
    kind: 'color',
    label: '1色覚（全色盲）',
    chromeLabel: 'Achromatopsia - no color',
    filter: {
      type: 'matrix',
      values: '0.213 0.715 0.072 0 0 0.213 0.715 0.072 0 0 0.213 0.715 0.072 0 0 0 0 0 1 0',
    },
  },
  {
    id: 'blurredVision',
    kind: 'vision',
    label: 'ぼやけ',
    chromeLabel: 'Blurred vision',
    filter: { type: 'blur', stdDeviation: 2 },
  },
  {
    id: 'reducedContrast',
    kind: 'vision',
    label: 'コントラスト低下',
    chromeLabel: 'Reduced contrast',
    filter: { type: 'gamma', offset: 0.5 },
  },
] as const;

export type SimulationId = (typeof SIMULATIONS)[number]['id'];

/** 色の見え方を置き換えるフィルター。互いに排他で、1つだけ選べる */
export const COLOR_SIMULATIONS = SIMULATIONS.filter((simulation) => simulation.kind === 'color');

/** ぼやけ・コントラスト低下。色覚のフィルターと重ねて適用できる */
export const VISION_SIMULATIONS = SIMULATIONS.filter((simulation) => simulation.kind === 'vision');

export const getFilterId = (id: SimulationId) => `vision-deficiency-${id}`;
