import { ArticleListContent, ArticleListContentsSkip, ArticleListMain } from '@/components/structures/ArticleListMain';
import { GlobalFooter } from '@/components/structures/GlobalFooter';
import { GlobalHeader } from '@/components/structures/GlobalHeader';
import { ArticleCategory } from '@/constants/articles';
import { resolveCategoryName } from '@/utils/articles';
import { getCategoryArticles, summarizeArticleTags } from '@/utils/ssg-articles';
import { Suspense } from 'react';
import { ArticleTagFilter } from './client';

type Props = {
  pageTitle: string;
  description: string;
  category: ArticleCategory;
};

export const ArticleCategoryPage = async ({ pageTitle, description, category }: Props) => {
  const blogs = await getCategoryArticles(category);
  const listType = category === 'tech-blog' ? 'simple' : 'thumbnail';
  const { tagYears } = summarizeArticleTags(blogs);

  const allArticleList = <ArticleListContent type={listType} list={blogs} />;

  return (
    <>
      <ArticleListContentsSkip category={category} />
      <GlobalHeader layout="wide-content" />

      <ArticleListMain title={pageTitle} description={description} category={category}>
        <Suspense fallback={allArticleList}>
          <ArticleTagFilter category={category} tagYears={tagYears} type={listType} allArticleList={allArticleList} />
        </Suspense>
      </ArticleListMain>

      <GlobalFooter currentPageTitle={resolveCategoryName(category)} />
    </>
  );
};
