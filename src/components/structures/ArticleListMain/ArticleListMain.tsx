import { PageTitle } from '@/components/structures/PageTitle';
import { ArticleCategoryLinkList } from '@/components/ui/features/ArticleCategoryLinkList';
import { ArticleCategory } from '@/constants/articles';
import { getCategoryArticles, summarizeArticleTags } from '@/utils/ssg-articles';
import { Suspense } from 'react';
import { ArticleFilterSideNav } from './parts/ArticleFilterSideNav';
import { ArticleListGrid } from './parts/ArticleListGrid';
import { ArticleListGridWithTagQuery } from './parts/ArticleListGridWithTagQuery';
import { ArticlePageTitleWithTagQuery } from './parts/ArticlePageTitleWithTagQuery';

type Props = {
  title: string;
  description: string;
  category: ArticleCategory;
  yearOrSubcategory?: string;
  children: React.ReactNode;
};

export const ArticleListMain = async ({
  title,
  description,
  category,
  yearOrSubcategory,
  children,
}: Readonly<Props>) => {
  const pageTitle = <PageTitle title={title} description={description} />;

  // タグのリンク先はカテゴリトップの絞り込みなので、件数もカテゴリ全体で数える。
  const { tagList } = summarizeArticleTags(await getCategoryArticles(category));
  const sideNav = (
    <ArticleFilterSideNav category={category} tagList={tagList} currentYearOrSubcategory={yearOrSubcategory} />
  );

  return (
    <main className="px-content-inline">
      <div className="max-w-structure mx-auto">
        {/* ?tag= で絞り込むのはカテゴリトップだけなので、年やシリーズのページではタイトルを固定する。 */}
        {yearOrSubcategory === undefined ? (
          <Suspense fallback={pageTitle}>
            <ArticlePageTitleWithTagQuery category={category} pageTitle={title} description={description} />
          </Suspense>
        ) : (
          pageTitle
        )}
      </div>

      <ArticleCategoryLinkList currentCategory={category} />

      <Suspense
        fallback={
          <ArticleListGrid category={category} isTagPage={false} sideNav={sideNav}>
            {children}
          </ArticleListGrid>
        }
      >
        <ArticleListGridWithTagQuery category={category} sideNav={sideNav}>
          {children}
        </ArticleListGridWithTagQuery>
      </Suspense>
    </main>
  );
};
