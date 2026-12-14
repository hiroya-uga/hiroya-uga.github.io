'use client';

import { ArticleListContent } from '@/components/structures/ArticleListMain/ArticleListContent';
import { RunButton } from '@/components/ui/buttons/RunButton';
import { LoadingIcon } from '@/components/ui/media/LoadingIcon';
import { type ArticleCategory } from '@/constants/articles';
import { ARTICLE_LIST_ID } from '@/constants/id';
import { type ArticleFrontMatter } from '@/utils/ssg-articles';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

interface Props {
  category: ArticleCategory;
  tag: string;
  years: string[];
  type: 'simple' | 'thumbnail';
}

export const ArticleListByTag = ({ category, tag, years, type }: Readonly<Props>) => {
  const [list, setList] = useState<ArticleFrontMatter[]>([]);
  const [fetchedYearCount, setFetchedYearCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // 初回はまだ一覧が空でボタンを押す前なので、ボタンの読み込み表示ではなくアイコンだけを出す。
  const [isInitialLoading, setIsInitialLoading] = useState(0 < years.length);
  const [errorMessage, setErrorMessage] = useState('');
  const listContainerRef = useRef<HTMLDivElement>(null);

  // state の更新は次の描画まで反映されないため、連打や StrictMode の effect 二重実行による二重 fetch は ref で防ぐ。
  const isLoadingRef = useRef(false);
  // state にするとリセットのために effect 内で setState が要り、余計な再描画が起きるため ref で持つ。
  const pendingFocusIndexRef = useRef(-1);

  const hasMore = fetchedYearCount < years.length;

  const loadNextYear = async () => {
    if (isLoadingRef.current || hasMore === false) {
      return;
    }

    isLoadingRef.current = true;
    setIsLoading(true);
    setErrorMessage('');

    try {
      const response = await fetch(`/generated-json/articles/${years[fetchedYearCount]}.json`);
      if (response.ok === false) {
        throw new Error(`${response.status}`);
      }

      const articles: ArticleFrontMatter[] = await response.json();
      const matchedList = articles.filter(
        (article) => article.category === category && article.topics?.includes(tag) === true,
      );

      // 初回はページ表示直後なので、フォーカスは動かさない。
      if (isInitialLoading === false) {
        pendingFocusIndexRef.current = list.length;
      }
      setList([...list, ...matchedList]);
      setFetchedYearCount(fetchedYearCount + 1);
    } catch {
      setErrorMessage('記事を読み込めませんでした。時間をおいて再度お試しください。');
    } finally {
      isLoadingRef.current = false;
      setIsLoading(false);
      setIsInitialLoading(false);
    }
  };

  const loadInitialYear = useEffectEvent(loadNextYear);

  useEffect(() => {
    void loadInitialYear();
  }, []);

  useEffect(() => {
    if (pendingFocusIndexRef.current === -1) {
      return;
    }

    listContainerRef.current?.querySelectorAll('li')[pendingFocusIndexRef.current]?.querySelector('a')?.focus();
    pendingFocusIndexRef.current = -1;
  }, [list]);

  const isEmpty = list.length === 0 && hasMore === false && isInitialLoading === false;

  return (
    <div className="space-y-8">
      {isEmpty ? (
        <p id={ARTICLE_LIST_ID} tabIndex={-1}>
          該当する記事はありません。
        </p>
      ) : (
        <div ref={listContainerRef}>
          <ArticleListContent type={type} list={list} />
        </div>
      )}

      {hasMore && (
        <>
          {isInitialLoading ? (
            <p className="grid aspect-video place-items-center">
              <LoadingIcon />
            </p>
          ) : (
            <p className="grid place-items-center">
              <RunButton isLoading={isLoading} onClick={loadNextYear}>
                さらに読み込む
              </RunButton>
            </p>
          )}

          <p className="mt-3 text-center text-sm empty:mt-0" role="alert">
            {errorMessage}
          </p>
        </>
      )}
    </div>
  );
};
