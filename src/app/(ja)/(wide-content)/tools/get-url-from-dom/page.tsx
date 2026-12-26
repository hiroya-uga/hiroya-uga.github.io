import { GetUrlFromDOMContent } from '@/app/(ja)/(wide-content)/tools/get-url-from-dom/Client';
import { JsonLd } from '@/components/structures/JsonLd';
import { PageTitle } from '@/components/structures/PageTitle';
import { ShareSection } from '@/components/structures/ShareSection';
import { Heading } from '@/components/ui/headings/Heading';
import { DEFAULT_JSON_LD, URL_ORIGIN } from '@/constants/meta';
import { getMetadata } from '@/utils/get-metadata';

export const metadata = getMetadata('/tools/get-url-from-dom');

const jsonLd = {
  ...DEFAULT_JSON_LD,
  '@type': 'WebApplication',
  name: metadata.pageTitle,
  description: metadata.description,
  url: `${URL_ORIGIN}/tools/get-url-from-dom`,
};

export default function Page() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <PageTitle title={metadata.pageTitle} description={metadata.description} shouldShowPrivacyPolicyMessage />
      <GetUrlFromDOMContent />

      <Heading level={2}>使い方</Heading>

      <ol className="list-decimal space-y-2 pl-7">
        <li>URLを抽出したいページやアプリケーションを開く</li>
        <li>
          <span className="pointer-fine:inline hidden">
            マウスドラッグや
            <kbd>
              <kbd>Ctrl</kbd>+<kbd>A</kbd>
            </kbd>
            を押下するなどで、
          </span>
          抽出したい範囲を選択する
        </li>
        <li>
          <span className="pointer-fine:inline hidden">
            <kbd>
              <kbd>Ctrl</kbd>+<kbd>C</kbd>
            </kbd>
            を押下して
          </span>
          コピーする
        </li>
        <li>
          本ツールの
          <b>入力エリア</b>をクリックする
        </li>
        <li>
          <span className="pointer-fine:inline hidden">
            <kbd>
              <kbd>Ctrl</kbd>+<kbd>V</kbd>
            </kbd>
            を押下して
          </span>
          貼り付ける
        </li>
        <li>
          <b>Result</b>からURLをコピーする
        </li>
      </ol>

      <ShareSection />
    </>
  );
}
