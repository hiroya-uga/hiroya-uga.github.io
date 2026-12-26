import { useId } from 'react';

import { CharacterCountContent } from '@/app/(ja)/(common)/tools/character-count/Client';
import { JsonLd } from '@/components/structures/JsonLd';
import { PageTitle } from '@/components/structures/PageTitle';
import { ShareSection } from '@/components/structures/ShareSection';
import { DEFAULT_JSON_LD, URL_ORIGIN } from '@/constants/meta';
import { getMetadata } from '@/utils/get-metadata';

export const metadata = getMetadata('/tools/character-count');

const jsonLd = {
  ...DEFAULT_JSON_LD,
  '@type': 'WebApplication',
  name: metadata.pageTitle,
  description: metadata.description,
  url: `${URL_ORIGIN}/tools/character-count`,
};

export default function Page() {
  const id = useId();

  return (
    <>
      <JsonLd data={jsonLd} />
      <PageTitle title={metadata.pageTitle} description={metadata.description} shouldShowPrivacyPolicyMessage>
        <p>本文に文字数をチェックしたいテキストを入力してください。</p>
      </PageTitle>
      <CharacterCountContent id={id} />
      <ShareSection />
    </>
  );
}
