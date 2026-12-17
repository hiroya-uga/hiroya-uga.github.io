import { type SimulationId } from './constants';

interface SampleVariant {
  content: React.ReactNode;
}

interface Sample {
  id: string;
  title: string;
  descriptions: string[];
  solutions: string[];
  targets: SimulationId[];
  original: SampleVariant;
  improved: SampleVariant;
}

const CONFUSING_COLORS = {
  seat: { available: '#046307', occupied: '#ED0B17' },
  stock: { inStock: '#0FAA13', outOfStock: '#e90242' },
  schedule: { meeting: '#E40881', deadline: '#D74101' },
} as const;

interface LegendItem {
  label: string;
  color: string;
  mark?: string;
}

interface LegendProps {
  items: LegendItem[];
}

const Legend = ({ items }: Readonly<LegendProps>) => {
  return (
    <ul className="gap-x-16PX flex flex-wrap text-sm">
      {items.map(({ label, color, mark }) => {
        return (
          <li key={label} className="gap-x-4PX flex items-center">
            <span
              aria-hidden="true"
              className="size-16PX grid place-items-center rounded-sm text-xs font-bold leading-none text-white"
              style={{ backgroundColor: color }}
            >
              {mark}
            </span>
            {label}
          </li>
        );
      })}
    </ul>
  );
};

const SEATS = [
  ['A1', false],
  ['A2', true],
  ['A3', true],
  ['A4', false],
  ['A5', true],
  ['A6', false],
  ['B1', true],
  ['B2', false],
  ['B3', false],
  ['B4', true],
  ['B5', true],
  ['B6', true],
] as const;

interface SeatSampleProps {
  isImproved: boolean;
}

const SeatSample = ({ isImproved }: Readonly<SeatSampleProps>) => {
  const { available, occupied } = CONFUSING_COLORS.seat;

  return (
    <div className="p-16PX grid gap-3 bg-white text-[#222]">
      <Legend
        items={[
          { label: '空席', color: available },
          { label: '満席', color: occupied, mark: isImproved ? '×' : undefined },
        ]}
      />
      <ul className="grid grid-cols-6 gap-2">
        {SEATS.map(([seat, isOccupied]) => {
          return (
            <li
              key={seat}
              className="grid h-10 place-items-center rounded text-sm font-bold text-white"
              style={{ backgroundColor: isOccupied ? occupied : available }}
            >
              {isImproved && isOccupied ? (
                <span className="gap-1PX flex items-center justify-between">
                  <span className="sr-only">満席</span>
                  <span aria-hidden="true">×</span>
                  <span>{seat}</span>
                </span>
              ) : (
                seat
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

const PRODUCTS = [
  ['ノートPC 14インチ', true],
  ['ワイヤレスマウス', false],
  ['USB-Cハブ', true],
  ['モバイルバッテリー', false],
] as const;

interface StockSampleProps {
  isImproved: boolean;
}

const StockSample = ({ isImproved }: Readonly<StockSampleProps>) => {
  const { inStock, outOfStock } = CONFUSING_COLORS.stock;

  return (
    <div className="p-16PX grid gap-3 bg-white text-[#222]">
      {isImproved === false && (
        <Legend
          items={[
            { label: '在庫あり', color: inStock },
            { label: '在庫なし', color: outOfStock },
          ]}
        />
      )}
      <ul className="grid gap-1">
        {PRODUCTS.map(([name, isInStock]) => {
          const color = isInStock ? inStock : outOfStock;

          return (
            <li key={name} className="gap-x-8PX flex items-center">
              <span
                aria-hidden="true"
                className="size-12PX block shrink-0 rounded-full"
                style={{ backgroundColor: color }}
              />
              {name}
              {isImproved && (
                <span className="ml-auto text-sm font-bold" style={isInStock ? undefined : { color }}>
                  {isInStock ? '在庫あり' : '在庫なし'}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

const SCHEDULE = [
  ['月', '定例', 'meeting'],
  ['火', '見積書', 'deadline'],
  ['水', 'A社', 'meeting'],
  ['木', '週報', 'deadline'],
  ['金', '1on1', 'meeting'],
] as const;

const SCHEDULE_LABELS = { meeting: '会議', deadline: '締め切り' } as const;

interface ScheduleSampleProps {
  isImproved: boolean;
}

const ScheduleSample = ({ isImproved }: Readonly<ScheduleSampleProps>) => {
  return (
    <div className="p-16PX grid gap-3 bg-white text-[#222]">
      {isImproved === false && (
        <Legend
          items={[
            { label: SCHEDULE_LABELS.meeting, color: CONFUSING_COLORS.schedule.meeting },
            { label: SCHEDULE_LABELS.deadline, color: CONFUSING_COLORS.schedule.deadline },
          ]}
        />
      )}
      <ul className="grid grid-cols-5 gap-2 text-center">
        {SCHEDULE.map(([day, event, category]) => {
          return (
            <li key={day} className="grid gap-1 font-bold">
              <span className="text-sm">{day}</span>
              <span
                className="rounded px-1 py-2 text-sm text-white"
                style={{ backgroundColor: CONFUSING_COLORS.schedule[category] }}
              >
                {isImproved && <span className="block text-xs">{SCHEDULE_LABELS[category]}</span>}
                {event}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

const CHART_SERIES = [
  {
    name: '今年',
    color: '#E8382F',
    dashArray: undefined,
    points: [
      [0, 70],
      [50, 52],
      [100, 58],
      [150, 30],
      [200, 36],
      [250, 12],
    ],
  },
  {
    name: '前年',
    color: '#3BA008',
    dashArray: '8 4',
    points: [
      [0, 78],
      [50, 66],
      [100, 46],
      [150, 50],
      [200, 28],
      [250, 24],
    ],
  },
  {
    name: '目標',
    color: '#A97B1E',
    dashArray: '2 4',
    points: [
      [0, 60],
      [50, 56],
      [100, 52],
      [150, 44],
      [200, 40],
      [250, 36],
    ],
  },
] as const;

interface ChartSampleProps {
  isImproved: boolean;
}

const ChartSample = ({ isImproved }: Readonly<ChartSampleProps>) => {
  return (
    <div className="p-16PX bg-white text-[#222]">
      <svg
        viewBox="-10 0 300 90"
        className="block h-auto w-full"
        role="img"
        aria-label="売上推移の折れ線グラフを模した例"
      >
        {CHART_SERIES.map(({ name, color, dashArray, points }) => {
          const [lastX, lastY] = points[points.length - 1];

          return (
            <g key={name}>
              <polyline
                points={points.map((point) => point.join(',')).join(' ')}
                fill="none"
                stroke={color}
                strokeWidth="3"
                strokeDasharray={isImproved ? dashArray : undefined}
              />
              {isImproved && (
                <text x={lastX + 8} y={lastY} dominantBaseline="middle" fontSize="10" fill="#222">
                  {name}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <ul className="gap-x-16PX mt-2 flex flex-wrap justify-center text-sm">
        {CHART_SERIES.map(({ name, color, dashArray }) => {
          return (
            <li key={name} className="gap-x-4PX flex items-center">
              <svg viewBox="0 0 24 4" className="w-24PX block h-auto" aria-hidden="true">
                <line
                  x1="0"
                  y1="2"
                  x2="24"
                  y2="2"
                  stroke={color}
                  strokeWidth="4"
                  strokeDasharray={isImproved ? dashArray : undefined}
                />
              </svg>
              {name}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

const FORM_FIELDS = [
  { label: 'お名前', value: '山田 太郎', isError: false },
  { label: 'メールアドレス', value: 'taro@example', isError: true },
  { label: '電話番号', value: '03-1234-5678', isError: false },
];

const FORM_COLORS = { valid: '#3FA34D', error: '#E8382F', errorText: '#B00020' } as const;

interface FormSampleProps {
  isImproved: boolean;
}

const FormSample = ({ isImproved }: Readonly<FormSampleProps>) => {
  return (
    <div className="p-16PX grid gap-2 bg-white text-[#222]">
      {FORM_FIELDS.map(({ label, value, isError }) => {
        return (
          <div key={label} className="grid gap-1">
            <span className="text-sm font-bold">{label}</span>
            {isImproved && isError && (
              <span className="text-sm font-bold" style={{ color: FORM_COLORS.errorText }}>
                ⚠ メールアドレスの形式が正しくありません
              </span>
            )}
            <span
              className="px-8PX block rounded border-2 py-1"
              style={{ borderColor: isError ? FORM_COLORS.error : FORM_COLORS.valid }}
            >
              {value}
            </span>
          </div>
        );
      })}
    </div>
  );
};

interface LinkSampleProps {
  color: string;
  isUnderlined: boolean;
}

const LinkSample = ({ color, isUnderlined }: Readonly<LinkSampleProps>) => {
  const linkClassName = isUnderlined ? 'underline' : undefined;

  return (
    // 実際のリンクにすると左右で同じリンクが並び、フォーカス順や読み上げが重複する
    <p className="p-16PX bg-white text-[#333]">
      お申し込みの前に、
      <span className={linkClassName} style={{ color }}>
        利用規約
      </span>
      と
      <span className={linkClassName} style={{ color }}>
        プライバシーポリシー
      </span>
      を必ずお読みください。内容に同意いただけない場合はお申し込みいただけません。
    </p>
  );
};

interface NoteSampleProps {
  isImproved: boolean;
}

const NoteSample = ({ isImproved }: Readonly<NoteSampleProps>) => {
  return (
    <div className="p-16PX bg-white">
      <p className="text-lg font-bold text-[#222]">月額 105円</p>
      <p className={isImproved ? 'text-sm text-[#595959]' : 'text-[0.6875rem] font-extralight text-[#928d8d]'}>
        <small>
          ※初月無料キャンペーン終了後は自動的に月額1,234円で更新されます。解約は更新日の7日前までに手続きが必要です。
        </small>
      </p>
    </div>
  );
};

export const SAMPLES: Sample[] = [
  {
    id: 'seat-map',
    title: '空席と満席を分けた座席表',
    targets: ['protanopia'],
    descriptions: [
      '空席を緑、満席を赤で塗り分けています。',
      '色の見え方によっては赤と緑の違いが分かりづらくなり、どの席が空いているか分かりません。',
    ],
    solutions: ['満席の席に「×」などの記号を添え、色が分からなくても状態が伝わるようにする。'],
    original: { content: <SeatSample isImproved={false} /> },
    improved: { content: <SeatSample isImproved /> },
  },
  {
    id: 'stock-status',
    title: '在庫の有無を示す商品一覧',
    targets: ['deuteranopia'],
    descriptions: [
      '在庫の有無を、商品名の前にある点の色だけで示しています。',
      '色の見え方によっては緑と赤の点の違いが分かりづらくなり、在庫があるのはどれか判別できません。',
    ],
    solutions: ['「在庫あり」「在庫なし」のように、状態を文字でも示す。'],
    original: { content: <StockSample isImproved={false} /> },
    improved: { content: <StockSample isImproved /> },
  },
  {
    id: 'schedule-category',
    title: '予定の種類を表現しているカレンダー',
    targets: ['tritanopia'],
    descriptions: [
      '会議をマゼンタ、締め切りをオレンジで塗り分けています。',
      '色の見え方によってはマゼンタとオレンジの違いが分かりづらくなり、どれが締め切りか分かりません。',
    ],
    solutions: ['予定の種類を文字やアイコンでも示す。'],
    original: { content: <ScheduleSample isImproved={false} /> },
    improved: { content: <ScheduleSample isImproved /> },
  },
  {
    id: 'chart-legend',
    title: '系列を区別するグラフ',
    targets: ['deuteranopia'],
    descriptions: [
      '凡例と線の対応が色だけで示されています。',
      '色の見え方によっては赤・緑・オレンジの違いが分かりづらくなり、どの線がどの系列か判別できません。',
    ],
    solutions: [
      '線の種類（実線・破線）やマーカーの形を変える、線の端に系列名を直接書くなど、色以外の手がかりも併用する。',
      '改善例では色を変えずに、線の種類と系列名で区別できるようにした。',
    ],
    original: { content: <ChartSample isImproved={false} /> },
    improved: { content: <ChartSample isImproved /> },
  },
  {
    id: 'form-border',
    title: '入力エラーを示すフォーム',
    targets: ['protanopia', 'deuteranopia'],
    descriptions: [
      'メールアドレス欄だけ枠線が赤くなってエラーを示していますが、色の見え方によっては赤と緑の枠線の違いが分かりづらくなり、どこがエラーか分かりません。',
    ],
    solutions: ['エラーメッセージやアイコンを添え、色が分からなくても伝わるようにする。'],
    original: { content: <FormSample isImproved={false} /> },
    improved: {
      content: <FormSample isImproved />,
    },
  },
  {
    id: 'link-color',
    title: '文中のリンク',
    targets: ['achromatopsia'],
    descriptions: [
      '青い文字がリンクですが、下線がありません。',
      '色の見え方によっては青いリンクと周りの黒い文字の違いが分かりづらくなり、どこがリンクか分かりません。',
    ],
    solutions: ['リンクには下線を付け、色だけで区別しない。'],
    original: {
      content: <LinkSample color="#1A0DAB" isUnderlined={false} />,
    },
    improved: {
      content: <LinkSample color="#1A0DAB" isUnderlined />,
    },
  },
  {
    id: 'thin-gray-text',
    title: '注釈などの小さい文字',
    targets: ['blurredVision', 'reducedContrast'],
    descriptions: [
      'デザイン上の「控えめな注釈」としてよく見かける表現です。',
      '見え方によっては、細い文字と背景の違いが分かりづらくなり、読めなくなります。',
    ],
    solutions: ['注釈であっても背景との明度差を十分に確保し、極端に細いウェイトや小さすぎる文字サイズを避ける。'],
    original: {
      content: <NoteSample isImproved={false} />,
    },
    improved: {
      content: <NoteSample isImproved />,
    },
  },
  {
    id: 'similar-characters',
    title: '形の似た文字が並ぶコード',
    targets: ['blurredVision'],
    descriptions: [
      '見え方によっては、0とO、8とB、1とlとIのような形の似た文字の違いが分かりづらくなります。',
      '予約番号やクーポンコードを書き写す場面で間違いのもとになります。',
    ],
    solutions: [
      '紛らわしい文字をコードに使わない、文字サイズを大きくする、等幅フォントで表示する、区切りを入れる、コピーボタンを用意する。',
    ],
    original: {
      content: (
        <p className="p-16PX bg-white text-[#222]">
          予約番号：<b className="text-[1.1875rem] tracking-wide">B8O0lI1S5</b>
        </p>
      ),
    },
    improved: {
      content: (
        <p className="p-16PX bg-white text-[1.1875rem] text-[#222]">
          予約番号：<b className="font-mono text-2xl font-bold tracking-widest">K7RX-4HPA</b>
        </p>
      ),
    },
  },
];
