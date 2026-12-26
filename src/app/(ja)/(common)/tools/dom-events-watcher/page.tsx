import { useId } from 'react';

import { DOMEventWatcherContent } from '@/app/(ja)/(common)/tools/dom-events-watcher/Client';
import { JsonLd } from '@/components/structures/JsonLd';
import { PageTitle } from '@/components/structures/PageTitle';
import { ShareSection } from '@/components/structures/ShareSection';
import { DOM_EVENTS_CONTAINER_ID } from '@/constants/id';
import { DEFAULT_JSON_LD, URL_ORIGIN } from '@/constants/meta';
import { getMetadata } from '@/utils/get-metadata';

export const metadata = getMetadata('/tools/dom-events-watcher');

const jsonLd = {
  ...DEFAULT_JSON_LD,
  '@type': 'WebApplication',
  name: metadata.pageTitle,
  description: metadata.description,
  url: `${URL_ORIGIN}/tools/dom-events-watcher`,
};

export default function Page() {
  const id = useId();

  return (
    <>
      <JsonLd data={jsonLd} />
      <PageTitle title={metadata.pageTitle}>
        <p className="mb-6">
          このページの
          <a href={`#${DOM_EVENTS_CONTAINER_ID}`} id={`${id}-title`}>
            いろんなイベントを受け取るフォーカス・スクロール可能なform要素
          </a>
          内のUIを操作すると、JavaScriptがどのようなイベントを受け取るのかを確認できます。
        </p>

        <p>
          イベントハンドラを持っている要素はform要素のみですが、一部のイベントによってはバブリングしないため直接イベントを受け取る要素にハンドラを登録しています。
        </p>

        <p id={`${id}-container-desc`}>
          <strong>ここで入力された値はどこにも送信されません。</strong>
        </p>
      </PageTitle>
      <DOMEventWatcherContent id={id} />
      <ShareSection />
    </>
  );
}
