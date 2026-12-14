import { ContentsSkip } from '@/components/structures/ContentsSkip';
import { type ArticleCategory } from '@/constants/articles';
import { ARTICLE_LIST_ID, ARTICLE_TAGS_ID, ARTICLE_YEARS_ID } from '@/constants/id';
import { resolveYearOrSubcategoryHeading } from '@/utils/articles';

interface Props {
  category: ArticleCategory;
}

export const ArticleListContentsSkip = ({ category }: Readonly<Props>) => {
  return (
    <ContentsSkip
      targets={[
        { id: ARTICLE_LIST_ID, label: '記事一覧' },
        { id: ARTICLE_TAGS_ID, label: 'タグで絞り込む' },
        { id: ARTICLE_YEARS_ID, label: resolveYearOrSubcategoryHeading(category) },
      ]}
    />
  );
};
