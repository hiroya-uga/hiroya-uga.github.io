'use client';

import { useSearchParams } from 'next/navigation';
import { ArticleTagLinkList } from './ArticleTagLinkList';

type Props = Omit<Parameters<typeof ArticleTagLinkList>[0], 'currentTag'>;

export const ArticleTagListWithTagQuery = (props: Readonly<Props>) => {
  const tag = useSearchParams().get('tag') ?? undefined;

  return <ArticleTagLinkList {...props} currentTag={tag} />;
};
