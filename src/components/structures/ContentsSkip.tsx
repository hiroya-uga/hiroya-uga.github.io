interface Props {
  targets: {
    id: string;
    label: string;
  }[];
}

export const ContentsSkip = ({ targets }: Readonly<Props>) => {
  return (
    // @skip スロットとして描画されると、Next.js はソフトナビゲーション時にスロットの先頭要素が画面内にあれば
    // スクロール済みとみなし、children 側のスクロールリセットが行われない。fixed の ul は常に画面内にあるため、
    // ボックスを持たない display: contents で包み、スクロール判定の対象から外す
    <div className="contents">
      <ul
        className="w1520:left-48PX w1520:top-16PX left-16PX top-48PX z-toast w1520:max-w-[calc(100vw-96PX)] fixed max-w-[calc(100vw-32PX)]"
        aria-label="スキップリンク"
      >
        {targets.map((target) => (
          <li key={target.id} className="not-focus-within:sr-only list-none">
            <a href={`#${target.id}`} className="text-high-contrast px-8PX bg-high-contrast-reverse block rounded-lg">
              {`${target.label}へスキップ`}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
};
