import { useId } from 'react';

import { CSSUnitsContent } from '@/app/(ja)/(common)/tools/css-units/Client';
import { JsonLd } from '@/components/structures/JsonLd';
import { PageTitle } from '@/components/structures/PageTitle';
import { ShareSection } from '@/components/structures/ShareSection';
import { DEFAULT_JSON_LD, URL_ORIGIN } from '@/constants/meta';
import { getMetadata } from '@/utils/get-metadata';

export const metadata = getMetadata('/tools/css-units');

const jsonLd = {
  ...DEFAULT_JSON_LD,
  '@type': 'WebApplication',
  name: metadata.pageTitle,
  description: metadata.description,
  url: `${URL_ORIGIN}/tools/css-units`,
};

export default function Page() {
  const id = useId();

  return (
    <>
      <JsonLd data={jsonLd} />
      <PageTitle title={metadata.pageTitle}>
        <p>{metadata.description}</p>
        <p className="mb-2">
          <a href={`#${id}`}>画面下部のスライダー</a>を動かして値を変化させてみましょう。
        </p>
        <p>
          参考：<a href="https://drafts.csswg.org/css-values/">CSS Values and Units Module</a>
        </p>
      </PageTitle>
      <CSSUnitsContent id={id} />
      <ShareSection />
    </>
  );
}
