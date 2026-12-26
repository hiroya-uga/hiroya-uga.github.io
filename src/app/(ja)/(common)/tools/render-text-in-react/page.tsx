import { RenderTextInReactPlaygroundContent } from '@/app/(ja)/(common)/tools/render-text-in-react/Client';
import { JsonLd } from '@/components/structures/JsonLd';
import { PageTitle } from '@/components/structures/PageTitle';
import { ShareSection } from '@/components/structures/ShareSection';
import { DEFAULT_JSON_LD, URL_ORIGIN } from '@/constants/meta';
import { getMetadata } from '@/utils/get-metadata';
import Link from 'next/link';

export const metadata = getMetadata('/tools/render-text-in-react');

const jsonLd = {
  ...DEFAULT_JSON_LD,
  '@type': 'WebApplication',
  name: metadata.pageTitle,
  description: metadata.description,
  url: `${URL_ORIGIN}/tools/render-text-in-react`,
};

export default function Page() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <PageTitle {...metadata}>
        <p>iOS 18 Safari + VoiceOverで読み上げが変わる様子が確認できます。</p>
        <p>
          参考記事：
          <Link href="/articles/tech-blog/2025/07-27-react-text-node/">
            Reactのテキストは記述の仕方で読み上げが変わってしまう件について
          </Link>
        </p>
      </PageTitle>

      <RenderTextInReactPlaygroundContent />

      <ShareSection />
    </>
  );
}
