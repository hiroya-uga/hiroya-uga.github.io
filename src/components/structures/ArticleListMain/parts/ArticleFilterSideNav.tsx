import { ARTICLE_PATH_PATTERN_LIST, type ArticleCategory, getSubCategoryName } from '@/constants/articles';
import { ARTICLE_TAGS_ID, ARTICLE_YEARS_ID } from '@/constants/id';
import { resolveYearOrSubcategoryHeading } from '@/utils/articles';
import { type ArticleTagCount } from '@/utils/ssg-articles';
import Link from 'next/link';
import { Suspense } from 'react';
import { ArticleTagLinkList } from './ArticleTagLinkList';
import { ArticleTagListWithTagQuery } from './ArticleTagListWithTagQuery';

interface Props {
  category: ArticleCategory;
  tagList: ArticleTagCount[];
  currentYearOrSubcategory?: string;
}

export const ArticleFilterSideNav = ({ category, tagList, currentYearOrSubcategory }: Readonly<Props>) => {
  const yearOrSubcategoryHeading = resolveYearOrSubcategoryHeading(category);

  return (
    <div className="w1024:w-248px w1024:ml-auto space-y-8">
      <nav aria-labelledby={ARTICLE_TAGS_ID}>
        <h2 className="bg-tertiary px-12PX py-1" id={ARTICLE_TAGS_ID} tabIndex={-1}>
          タグで絞り込む
        </h2>

        <div className="bg-secondary px-12PX py-3">
          {currentYearOrSubcategory === undefined ? (
            <Suspense fallback={<ArticleTagLinkList category={category} tagList={tagList} />}>
              <ArticleTagListWithTagQuery category={category} tagList={tagList} />
            </Suspense>
          ) : (
            <ArticleTagLinkList category={category} tagList={tagList} />
          )}
        </div>
      </nav>

      <nav aria-labelledby={ARTICLE_YEARS_ID}>
        <h2 className="bg-tertiary px-12PX py-1" id={ARTICLE_YEARS_ID} tabIndex={-1}>
          {yearOrSubcategoryHeading}
        </h2>

        <ul className="bg-secondary px-12PX py-3">
          {ARTICLE_PATH_PATTERN_LIST[category].map((yearOrSubcategory) => (
            <li key={yearOrSubcategory}>
              {yearOrSubcategory === currentYearOrSubcategory ? (
                <a aria-current="page">{getSubCategoryName(yearOrSubcategory)}</a>
              ) : (
                <Link href={`/articles/${category}/${yearOrSubcategory}`}>{getSubCategoryName(yearOrSubcategory)}</Link>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};
