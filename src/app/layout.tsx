import '@/app/(ja)/common.css';
import '@/app/globals.css';

import { Metadata } from 'next';
import { LINE_Seed_JP } from 'next/font/google';
import fs from 'node:fs';
import path from 'node:path';
import { Suspense } from 'react';

import { Comment } from '@/components/jokes/Comment';
import { Console } from '@/components/jokes/Console';
import { GrassAchievement } from '@/components/jokes/GrassAchievement';
import { FocusStartingPointReset } from '@/components/layouts/FocusStartingPointReset';
import { Analytics } from '@/components/ui/features/Analytics';
import { LoadWebComponents } from '@/components/WebComponents';
import { BODY_ELEMENT_ID, DIALOG_PORTAL_ID, DIALOG_TOAST_PORTAL_ID, SVG_PORTAL_ID } from '@/constants/id';
import { URL_ORIGIN } from '@/constants/meta';
import { getTheme } from '@/utils/get-theme';

const lineSeedJp = LINE_Seed_JP({
  weight: ['100', '400', '700', '800'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-line-seed-jp',
  adjustFontFallback: false,
  // Slackbot は先頭 32KB しか読まない。unicode-range 分割の全ファイルを preload すると og:* がその範囲外に押し出される
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(URL_ORIGIN),
  icons: {
    icon: '/favicon.png',
  },
};

const initScript = fs.readFileSync(path.join(process.cwd(), 'src/scripts/init.js'), 'utf8').replaceAll(/\n|\s{2}/g, '');

interface Props {
  children: React.ReactNode;
  /** スキップリンク。ページごとに @skip スロットで定義する */
  skip: React.ReactNode;
}

export default function RootLayout({ children, skip }: Readonly<Props>) {
  const theme = getTheme();

  return (
    <html lang="ja" data-theme={theme} className={lineSeedJp.variable} suppressHydrationWarning>
      <head>
        <meta name="text-scale" content="scale" />

        <Comment />
        <Suspense>
          <Analytics />
          <Console />
          <GrassAchievement />
          <LoadWebComponents />
        </Suspense>

        <script dangerouslySetInnerHTML={{ __html: initScript }} />
      </head>
      <body id={BODY_ELEMENT_ID}>
        {/* Next.js はソフトナビゲーション後にフォーカスを動かさず、Tab がクリックしたリンクの位置から始まってスキップリンクを飛ばすため、先頭に戻す */}
        {/* 16.4.6 の layout-router.js に resetting focus on navigation is deferred とある。Next.js が対応したら外す */}
        <FocusStartingPointReset />
        {skip}
        <div id={DIALOG_PORTAL_ID} />
        <div
          id={DIALOG_TOAST_PORTAL_ID}
          className="z-toast pointer-events-none fixed right-0 top-0 max-h-full max-w-[min(400px,95%)] space-y-2 overflow-y-auto overflow-x-clip pt-4"
        />
        {children}

        <div id={SVG_PORTAL_ID} hidden />
      </body>
    </html>
  );
}
