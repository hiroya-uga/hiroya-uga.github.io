import { ToolsVisionDeficiencyPlaygroundPage } from '@/components/pages/ToolsVisionDeficiencyPlaygroundPage';
import { JsonLd } from '@/components/structures/JsonLd';
import { DEFAULT_JSON_LD, URL_ORIGIN } from '@/constants/meta';
import { getMetadata } from '@/utils/get-metadata';

export const metadata = getMetadata('/tools/vision-deficiency-playground');

const jsonLd = {
  ...DEFAULT_JSON_LD,
  '@type': 'WebApplication',
  name: metadata.pageTitle,
  description: metadata.description,
  url: `${URL_ORIGIN}/tools/vision-deficiency-playground`,
};

export default function Page() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <ToolsVisionDeficiencyPlaygroundPage metadata={metadata} />
    </>
  );
}
