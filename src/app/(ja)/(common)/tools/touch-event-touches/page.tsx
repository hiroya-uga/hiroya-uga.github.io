import { TouchEventTouchesContent } from '@/app/(ja)/(common)/tools/touch-event-touches/Client';
import { JsonLd } from '@/components/structures/JsonLd';
import { PageTitle } from '@/components/structures/PageTitle';
import { ShareSection } from '@/components/structures/ShareSection';
import { DEFAULT_JSON_LD, URL_ORIGIN } from '@/constants/meta';
import { getMetadata } from '@/utils/get-metadata';

export const metadata = getMetadata('/tools/touch-event-touches');

const jsonLd = {
  ...DEFAULT_JSON_LD,
  '@type': 'WebApplication',
  name: metadata.pageTitle,
  description: metadata.description,
  url: `${URL_ORIGIN}/tools/touch-event-touches`,
};

export default function Page() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <PageTitle title={metadata.pageTitle} description={metadata.description} />
      <TouchEventTouchesContent />
      <ShareSection />
    </>
  );
}
