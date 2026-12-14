import { type ArticleCategory } from '@/constants/articles';
import clsx from 'clsx';
import Link from 'next/link';

interface Props {
  category: ArticleCategory;
  isTagPage: boolean;
  sideNav: React.ReactNode;
  children: React.ReactNode;
}

export const ArticleListGrid = ({ category, isTagPage, sideNav, children }: Readonly<Props>) => {
  return (
    <div
      className={clsx([
        'w1024:grid-cols-[1fr_minmax(auto,25%)] max-w-structure w1024:items-start gap-x-32PX mx-auto grid gap-y-20',
        isTagPage ? 'w640:mt-0 mt-2' : 'w640:mt-8 mt-6',
      ])}
    >
      <div>
        {isTagPage ? (
          <>
            <p className="leading-38px ml-auto w-fit text-sm">
              <Link href={`/articles/${category}/`}>すべての記事を表示</Link>
            </p>
            {children}
          </>
        ) : (
          children
        )}
      </div>

      {sideNav}
    </div>
  );
};
