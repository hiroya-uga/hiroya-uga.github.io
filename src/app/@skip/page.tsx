// [...catchAll] はトップページ（/）に一致しないため、ソフトナビゲーションで前のページの内容が残らないよう明示的に空にする
export default function Skip() {
  return null;
}
