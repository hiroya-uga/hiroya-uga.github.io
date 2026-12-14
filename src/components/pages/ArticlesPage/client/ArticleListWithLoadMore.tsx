'use client';

import { ArticleListContent } from '@/components/structures/ArticleListMain/ArticleListContent';
import { RunButton } from '@/components/ui/buttons/RunButton';
import { ArticleFrontMatter } from '@/utils/ssg-articles';
import { useEffect, useRef, useState } from 'react';

interface Props {
  initialList: ArticleFrontMatter[];
  /** public/generated-json/articles/ にある年。新しい順 */
  years: string[];
  totalCount: number;
  pageSize: number;
}

export const ArticleListWithLoadMore = ({ initialList, years, totalCount, pageSize }: Readonly<Props>) => {
  const [knownList, setKnownList] = useState(initialList);
  const [fetchedYearCount, setFetchedYearCount] = useState(0);
  const [visibleCount, setVisibleCount] = useState(initialList.length);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const listContainerRef = useRef<HTMLDivElement>(null);
  // state の更新は次の描画まで反映されないため、連打による二重 fetch は ref で防ぐ。
  const isLoadingRef = useRef(false);
  // state にするとリセットのために effect 内で setState が要り、余計な再描画が起きるため ref で持つ。
  const pendingFocusIndexRef = useRef(-1);

  const hasMore = visibleCount < totalCount && (visibleCount < knownList.length || fetchedYearCount < years.length);

  useEffect(() => {
    if (pendingFocusIndexRef.current === -1) {
      return;
    }

    listContainerRef.current?.querySelectorAll('li')[pendingFocusIndexRef.current]?.querySelector('a')?.focus();
    pendingFocusIndexRef.current = -1;
  }, [visibleCount]);

  const handleLoadMore = async () => {
    if (isLoadingRef.current || hasMore === false) {
      return;
    }

    isLoadingRef.current = true;
    setIsLoading(true);
    setErrorMessage('');

    const targetCount = visibleCount + pageSize;
    let nextKnownList = knownList;
    let nextFetchedYearCount = fetchedYearCount;

    try {
      while (nextKnownList.length < targetCount && nextFetchedYearCount < years.length) {
        const response = await fetch(`/generated-json/articles/${years[nextFetchedYearCount]}.json`);
        if (response.ok === false) {
          throw new Error(`${response.status}`);
        }

        const articles: ArticleFrontMatter[] = await response.json();
        const knownPathnames = new Set(nextKnownList.map((article) => article.pathname));
        nextKnownList = [
          ...nextKnownList,
          ...articles.filter((article) => knownPathnames.has(article.pathname) === false),
        ];
        nextFetchedYearCount += 1;
      }

      pendingFocusIndexRef.current = visibleCount;
      setVisibleCount(Math.min(targetCount, nextKnownList.length));
    } catch {
      setErrorMessage('記事を読み込めませんでした。時間をおいて再度お試しください。');
    } finally {
      setKnownList(nextKnownList);
      setFetchedYearCount(nextFetchedYearCount);
      isLoadingRef.current = false;
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div ref={listContainerRef}>
        <ArticleListContent list={knownList.slice(0, visibleCount)} />
      </div>

      {hasMore && (
        <>
          <p className="grid place-items-center">
            <RunButton isLoading={isLoading} onClick={handleLoadMore}>
              さらに読み込む
            </RunButton>
          </p>

          <p className="mt-3 text-center text-sm empty:mt-0" role="alert">
            {errorMessage}
          </p>
        </>
      )}
    </div>
  );
};
