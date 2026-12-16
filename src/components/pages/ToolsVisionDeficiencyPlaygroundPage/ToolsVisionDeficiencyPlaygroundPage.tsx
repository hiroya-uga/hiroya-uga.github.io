import { PageTitle } from '@/components/structures/PageTitle';
import { ShareSection } from '@/components/structures/ShareSection';
import { Metadata } from '@/utils/get-metadata';

import { Heading } from '@/components/ui/headings/Heading';

import { NoteList } from '@/components/ui/lists/NoteList';
import Link from 'next/link';
import { VisionDeficiencyPlayground } from './client';

interface Props {
  metadata: Pick<Metadata, 'pageTitle' | 'following' | 'description'>;
}

export const ToolsVisionDeficiencyPlaygroundPage = ({ metadata }: Props) => {
  return (
    <>
      <PageTitle {...metadata}>
        <p>
          Chrome DevToolsの
          <a href="https://developer.chrome.com/docs/chromium/cvd?hl=ja">色覚エミュレーション</a>
          のフィルターをCSSで再現した表示や、改善例を切り替えながら比較してみましょう。
        </p>

        <div className="mt-paragraph">
          <NoteList
            list={[
              '本ツールはデザインやコンテンツの見え方を確認するためのもので、医学的な診断や検査に用いることはできません。',
              '再現しているのは各特性の典型的なモデルによる近似です。実際の見え方は人によって異なり、特定の人の見え方をそのまま表すものではありません。',
              '再現の結果は、ディスプレイの色域や明るさ、周囲の照明によっても変わります。',
              '掲載している改善例が、すべての人にとって見やすいとは限りません。',
            ]}
          />
        </div>
      </PageTitle>

      <VisionDeficiencyPlayground />

      <Heading level={2}>💡 Chromeのエミュレーションで確認する</Heading>

      <ol className="mb-paragraph list-decimal pl-6 leading-relaxed">
        <li>
          DevToolsを開きます（macOSは
          <kbd>
            <kbd>⌘</kbd>+<kbd>⌥</kbd>+<kbd>I</kbd>
          </kbd>
          、Windowsは
          <kbd>
            <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>I</kbd>
          </kbd>
          ）。
        </li>
        <li>
          コマンドメニュー（macOSは
          <kbd>
            <kbd>⌘</kbd>+<kbd>⇧</kbd>+<kbd>P</kbd>
          </kbd>
          、Windowsは
          <kbd>
            <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>
          </kbd>
          ）で<code>Show Rendering</code>を実行します。
        </li>
        <li>
          Renderingパネルの<code>Emulate vision deficiencies</code>から、確認したい特性を選びます。
        </li>
      </ol>

      <NoteList
        list={[
          {
            key: 'contrast',
            value: (
              <>
                実際のコントラスト比を調べたいときは、
                <Link href="/tools/contrast-checker">コントラストチェッカー</Link>をご利用ください。
              </>
            ),
          },
        ]}
      />

      <ShareSection />
    </>
  );
};
