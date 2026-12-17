'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

export const FocusStartingPointReset = () => {
  const pathname = usePathname();
  const sentinelRef = useRef<HTMLSpanElement>(null);
  const previousPathnameRef = useRef(pathname);

  useEffect(() => {
    // 初回表示ではブラウザが文書の先頭から Tab を始めるため、ソフトナビゲーションのときだけ戻す
    if (previousPathnameRef.current === pathname) {
      return;
    }
    previousPathnameRef.current = pathname;

    // ハッシュ付きの遷移では、移動先の要素から Tab を始めたい
    if (window.location.hash !== '') {
      return;
    }

    // 入力中のフォームなど、利用者が意図して置いているフォーカスは奪わない
    const { activeElement } = document;
    if (
      activeElement !== null &&
      activeElement !== document.body &&
      activeElement instanceof HTMLAnchorElement === false
    ) {
      return;
    }

    // 開始点だけを動かす API はないため、フォーカスしてすぐ外す
    sentinelRef.current?.focus({ preventScroll: true });
    sentinelRef.current?.blur();
  }, [pathname]);

  return <span ref={sentinelRef} tabIndex={-1} />;
};
