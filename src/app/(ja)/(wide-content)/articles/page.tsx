import { ArticlesPage } from '@/components/pages/ArticlesPage';
import { JsonLd } from '@/components/structures/JsonLd';
import { DEFAULT_JSON_LD, SITE_NAME, URL_ORIGIN } from '@/constants/meta';
import { generateOgpImage } from '@/libs/generate-ogp';
import { getMetadata } from '@/utils/get-metadata';
import { Metadata } from 'next';

const metadata = getMetadata('/articles');
const { pageTitle, description } = metadata;

const jsonLd = {
  ...DEFAULT_JSON_LD,
  '@type': 'Blog',
  name: pageTitle,
  description: description,
  url: `${URL_ORIGIN}/articles/`,
};

export default function Page() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <ArticlesPage pageTitle={pageTitle} description={description} />
    </>
  );
}
export async function generateMetadata(): Promise<Metadata> {
  const ogImage = await generateOgpImage(['articles'], pageTitle);
  const url = `${URL_ORIGIN}/articles/`;

  return {
    title: pageTitle,
    description,
    twitter: {
      creator: '@hiroya_UGA',
    },
    openGraph: {
      siteName: SITE_NAME,
      title: pageTitle,
      description,
      type: 'website',
      url,
      images: [
        {
          url: ogImage,
          alt: `${SITE_NAME} ${pageTitle}`,
          width: 1200,
          height: 630,
        },
      ],
    },
    alternates: {
      canonical: url,
    },
  };
}
