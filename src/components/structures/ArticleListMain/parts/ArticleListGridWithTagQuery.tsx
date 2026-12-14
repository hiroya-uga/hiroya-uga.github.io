'use client';

import { useSearchParams } from 'next/navigation';
import { ArticleListGrid } from './ArticleListGrid';

type Props = Omit<Parameters<typeof ArticleListGrid>[0], 'isTagPage'>;

export const ArticleListGridWithTagQuery = (props: Readonly<Props>) => {
  const isTagPage = (useSearchParams().get('tag') ?? '') !== '';

  return <ArticleListGrid {...props} isTagPage={isTagPage} />;
};
