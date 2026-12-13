import { PageTitle } from '@/components/structures/PageTitle';
import { ArticleCategoryLinkList } from '@/components/ui/features/ArticleCategoryLinkList/ArticleCategoryLinkList';
import { getAllArticles } from '@/utils/ssg-articles';
import Link from 'next/link';
import { LoadMoreArticleList } from './client';

interface Props {
  pageTitle: string;
  description: string;
}

const PAGE_SIZE = 12;

export const ArticlesPage = async ({ pageTitle, description }: Readonly<Props>) => {
  const articles = await getAllArticles();
  const years = [...new Set(articles.map((article) => article.publishedAt.slice(0, 4)))];

  return (
    <>
      <PageTitle title={pageTitle} description={description}>
        <p className="mb-paragraph">
          <Link href="/documents/media/">外部メディアリンク一覧はこちら</Link>をご覧ください。
        </p>
      </PageTitle>
      <div className="space-y-8">
        <ArticleCategoryLinkList />
        <LoadMoreArticleList
          initialList={articles.slice(0, PAGE_SIZE)}
          years={years}
          totalCount={articles.length}
          pageSize={PAGE_SIZE}
        />
      </div>
    </>
  );
};
