import { type ArticleCategory } from '@/constants/articles';
import { type ArticleTagCount } from '@/utils/ssg-articles';
import Link from 'next/link';
import { useId } from 'react';

interface Props {
  category: ArticleCategory;
  tagList: ArticleTagCount[];
  currentTag?: string;
}

export const ArticleTagLinkList = ({ category, tagList, currentTag }: Readonly<Props>) => {
  const id = useId();

  return (
    <ul>
      {tagList.map(({ tag, count }) => {
        const describedById = `${id}-${tag}-count`;

        return (
          <li key={tag}>
            {tag === currentTag ? (
              <a aria-current="page">{`${tag}（${count}）`}</a>
            ) : (
              <>
                <Link
                  href={{
                    pathname: `/articles/${category}/`,
                    query: { tag },
                  }}
                  aria-describedby={describedById}
                >
                  {tag}
                </Link>
                <span id={describedById}>{`（${count}）`}</span>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
};
