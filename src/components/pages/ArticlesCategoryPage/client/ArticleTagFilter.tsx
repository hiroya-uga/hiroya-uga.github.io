'use client';

import { type ArticleCategory } from '@/constants/articles';
import clsx from 'clsx';
import { useSearchParams } from 'next/navigation';
import { ArticleListByTag } from './ArticleListByTag';

interface Props {
  category: ArticleCategory;
  tagYears: Record<string, string[]>;
  type: 'simple' | 'thumbnail';
  allArticleList: React.ReactNode;
}

export const ArticleTagFilter = ({ category, tagYears, type, allArticleList }: Readonly<Props>) => {
  const tag = useSearchParams().get('tag') ?? '';

  if (tag === '') {
    return allArticleList;
  }

  return (
    <div className={clsx([type === 'simple' ? 'w1024:mt-2.5 w640:mt-3' : 'w1024:mt-9px mt-3'])}>
      <ArticleListByTag
        key={tag}
        category={category}
        tag={tag}
        // 未知のタグは読み込む年がないので、そのまま「該当する記事はありません。」になる。
        years={Object.hasOwn(tagYears, tag) ? tagYears[tag] : []}
        type={type}
      />
    </div>
  );
};
