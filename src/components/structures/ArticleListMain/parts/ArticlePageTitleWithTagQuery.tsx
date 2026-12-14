'use client';

import { getArticlesPageMeta } from '@/app/(ja)/(articles)/articles/[...slug]/utils';
import { PageTitle } from '@/components/structures/PageTitle';
import { type ArticleCategory } from '@/constants/articles';
import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

interface Props {
  category: ArticleCategory;
  pageTitle: string;
  description: string;
}

export const ArticlePageTitleWithTagQuery = ({ category, pageTitle, description }: Readonly<Props>) => {
  const tag = useSearchParams().get('tag') ?? '';
  const tagFilteredMeta = tag === '' ? null : getArticlesPageMeta.tagFilteredPage(category, tag);
  const documentTitle = tagFilteredMeta?.title;

  // - タグ名ごとにURLを発行したくない
  // - SSRは動作させたくない
  // - `?tag=value` 方式を採用するとページタイトルをNext.js標準では変更できない
  // - `canonical`変わらないし変えなくてもいいかもしれないが、UX的に違和感があるのでObserveする
  useEffect(() => {
    if (documentTitle === undefined) {
      return;
    }

    const applyTitle = () => {
      // <title> が存在しないときに document.title へ代入すると、Next の管理外の <title> が作られる。
      const titleElement = document.head.querySelector('title');

      if (titleElement === null || titleElement.textContent === documentTitle) {
        return;
      }

      titleElement.textContent = documentTitle;
    };

    applyTitle();
    const observer = new MutationObserver(applyTitle);
    observer.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    // このコンポーネントが不要な画面に遷移した場合、titleはNextが戻すため、巻き戻しは実装しない。
    return () => {
      observer.disconnect();
    };
  }, [documentTitle]);

  return <PageTitle title={tagFilteredMeta?.pageTitle ?? pageTitle} description={description} />;
};
