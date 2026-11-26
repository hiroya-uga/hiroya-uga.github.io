import { PageTitle } from '@/components/structures/PageTitle';
import { ShareSection } from '@/components/structures/ShareSection';
import { Lang } from '@/types/lang';
import { Metadata } from '@/utils/get-metadata';

import { PointerTargetSizePlayground } from './client';

interface Props {
  lang: Lang;
  metadata: Pick<Metadata, 'pageTitle' | 'description'>;
}

export const ToolsPointerTargetSizePlaygroundPage = ({ lang, metadata }: Props) => {
  return (
    <>
      <PageTitle {...metadata} lang={lang} shouldShowOtherLanguageLink />
      <PointerTargetSizePlayground lang={lang} />
      <ShareSection lang={lang} />
    </>
  );
};
