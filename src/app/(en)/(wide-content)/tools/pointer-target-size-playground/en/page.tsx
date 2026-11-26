import { ToolsPointerTargetSizePlaygroundPage } from '@/components/pages/ToolsPointerTargetSizePlaygroundPage';
import { JsonLd } from '@/components/structures/JsonLd';
import { DEFAULT_JSON_LD, URL_ORIGIN } from '@/constants/meta';
import { getMetadata } from '@/utils/get-metadata';

export const metadata = getMetadata('/tools/pointer-target-size-playground/en');

const jsonLd = {
  ...DEFAULT_JSON_LD,
  '@type': 'WebApplication',
  name: metadata.pageTitle,
  description: metadata.description,
  url: `${URL_ORIGIN}/tools/pointer-target-size-playground/en`,
  inLanguage: 'en',
};

export default function Page() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <ToolsPointerTargetSizePlaygroundPage lang="en" metadata={metadata} />
    </>
  );
}
