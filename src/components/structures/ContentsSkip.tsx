interface Props {
  targets: {
    id: string;
    label: string;
  }[];
}

export const ContentsSkip = ({ targets }: Readonly<Props>) => {
  return (
    <ul
      className="w1520:left-48PX w1520:top-16PX left-16PX top-48PX z-toast w1520:max-w-[calc(100vw-96PX)] fixed max-w-[calc(100vw-32PX)]"
      aria-label="スキップリンク"
    >
      {targets.map((target) => (
        <li key={target.id} className="not-focus-within:sr-only list-none">
          <a href={`#${target.id}`} className="text-high-contrast-reverse px-8PX bg-high-contrast block rounded-lg">
            {`${target.label}へスキップ`}
          </a>
        </li>
      ))}
    </ul>
  );
};
