import { ArticleListContent, ArticleListContentsSkip, ArticleListMain } from '@/components/structures/ArticleListMain';
import { GlobalFooter } from '@/components/structures/GlobalFooter';
import { GlobalHeader } from '@/components/structures/GlobalHeader';
import { ARTICLE_PATH_PATTERN_LIST, ArticleCategory, getSubCategoryName } from '@/constants/articles';
import { resolveCategoryName } from '@/utils/articles';
import { getArticleMarkdownFilePath } from '@/utils/get-article-markdown-file-path';
import { getArticles } from '@/utils/ssg-articles';
import { notFound } from 'next/navigation';

type Props = { pageTitle: string; description: string; category: ArticleCategory; yearOrSubcategory: string };

export const ArticleYearOrSubCategoryPage = async ({ pageTitle, description, category, yearOrSubcategory }: Props) => {
  const notExistYearOrSubcategory = ARTICLE_PATH_PATTERN_LIST[category].includes(yearOrSubcategory) === false;

  if (notExistYearOrSubcategory) {
    return notFound();
  }

  const blogs = await getArticles(
    getArticleMarkdownFilePath(category, yearOrSubcategory),
    `/articles/${category}/${yearOrSubcategory}`,
  );

  return (
    <>
      <ArticleListContentsSkip category={category} />
      <GlobalHeader layout="wide-content" />

      <ArticleListMain
        title={pageTitle}
        description={description}
        category={category}
        yearOrSubcategory={yearOrSubcategory}
      >
        <ArticleListContent type={category === 'tech-blog' ? 'simple' : 'thumbnail'} list={blogs} />
      </ArticleListMain>

      <GlobalFooter
        additionalBreadcrumbs={[{ href: `/articles/${category}`, title: resolveCategoryName(category) }]}
        currentPageTitle={getSubCategoryName(yearOrSubcategory)}
      />
    </>
  );
};
