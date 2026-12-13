// Safariでレンダリングがおかしくなるので、beforeの代わりにspan要素を使う
interface Props {
  alt?: string;
}

export const LoadingIcon = ({ alt = '読み込み中' }: Readonly<Props>) => {
  return (
    <span
      role={alt ? 'img' : 'presentation'}
      aria-label={alt || undefined}
      className="w-36PX relative block aspect-square h-auto max-w-full origin-center cursor-progress"
    >
      <span className="absolute inset-0 size-full animate-spin rounded-full border-2 border-gray-300 border-t-gray-800"></span>
    </span>
  );
};

export const LOADING_ICON_HTML = `<span class="relative block size-36PX origin-center cursor-progress" role="presentation">
  <span class="absolute inset-0 size-full animate-spin rounded-full border-2 border-gray-300 border-t-gray-800"></span>
</span>`;
