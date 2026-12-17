import { ArticleCard } from '@/components/ui/cards/ArticleCard';
import { ArticleCategoryLinkList } from '@/components/ui/features/ArticleCategoryLinkList';
import { SvgIcon } from '@/components/ui/media/SvgIcon';
import { CATEGORIES_SECTION_HEADING_ID } from '@/constants/id';
import { getMetadata } from '@/utils/get-metadata';
import { getAllArticles } from '@/utils/ssg-articles';
import clsx from 'clsx';
import Link from 'next/link';

const MAIN_PAGES = [
  { emoji: '🔧', href: '/tools' },
  { emoji: '🎮', href: '/games' },
  { emoji: '📚', href: '/documents' },
] as const;

const ArticleListForTop = async () => {
  const articles = (await getAllArticles()).slice(0, 6);

  return (
    <>
      {articles.map((article) => (
        <li key={article.pathname} className="grid">
          <ArticleCard type="compact" article={article} />
        </li>
      ))}
    </>
  );
};

export const CategoriesSection = () => {
  return (
    <div className="bg-tertiary px-content-inline pt-(--x-section-padding-top) pb-(--x-section-padding-bottom)">
      <div className="max-w-content mx-auto">
        <h2 className="outline-none" id={CATEGORIES_SECTION_HEADING_ID}>
          Categories
        </h2>

        <div className={clsx(['mt-5', 'w640:mt-7'])}>
          <ul className="w640:mb-0 w640:grid w640:grid-cols-3 w640:gap-16PX">
            {MAIN_PAGES.map(({ emoji, href }) => {
              const { pageTitle } = getMetadata(href);
              return (
                <li
                  key={href}
                  className={clsx([
                    'not-last:border-b not-last:border-b-(--background-color-tertiary) group border-solid',
                    'w640:border-0!',
                  ])}
                >
                  <Link
                    href={href}
                    className={clsx([
                      'bg-secondary group relative block overflow-hidden px-4 py-10 no-underline group-first:rounded-t-lg group-last:rounded-b-lg',
                      'w640:rounded-lg w640:grid w640:grid-cols-[max(80px,40%)_1fr] w640:gap-x-16PX w640:p-8PX w640:pr-32PX w640:items-center',
                    ])}
                  >
                    <span
                      className={clsx([
                        'select-none',
                        'w640:bg-primary w640:font-emoji w640:pt-1 w640:grid w640:items-center w640:overflow-hidden w640:rounded-md w640:leading-none w640:aspect-square w640:relative pointer-events-none',
                      ])}
                      aria-hidden="true"
                    >
                      <span className="w640:transition-transform w640:duration-300 w640:group-hover:scale-[1.15] w640:blur-none w640:opacity-100 w640:text-[48px] w640:ml-4 w640:relative w640:top-0 blur-xs absolute right-0 top-1.5 text-[200px] leading-none opacity-30">
                        {emoji}
                      </span>

                      <span className="w640:block left-2/5 absolute top-1/4 hidden text-[72px] opacity-5 brightness-0 dark:brightness-[100]">
                        {emoji}
                      </span>
                    </span>
                    <span className="font-bold underline decoration-transparent transition-[text-decoration-color] duration-200 group-hover:decoration-current">
                      <span className="mb-3px w640:mb-5px w640:ml-1 mr-6PX w640:mr-12PX w640:hidden w640:size-3 relative inline-block size-4 align-middle">
                        <SvgIcon name="arrow2-right" alt="" className="" />
                      </span>
                      {pageTitle}
                    </span>
                    <SvgIcon
                      name="arrow-right"
                      alt=""
                      className={clsx([
                        'w640:size-3 w640:block',
                        'right-12PX absolute bottom-0 top-0 my-auto hidden size-4 transition-[opacity,right]',
                        'group-hover:right-8PX',
                      ])}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="w640:mt-64px w640:pl-1 mt-12 pl-2">
            <h3 className={clsx(['text-2xl font-bold', 'w640:text-[2rem]'])}>
              <Link
                href="/articles"
                className="group grid w-fit grid-cols-[auto_1fr] items-center gap-2 text-inherit no-underline [--x-fill:currentColor] hover:underline"
              >
                <span>Articles</span>
                <SvgIcon
                  name="arrow-left"
                  alt=""
                  className="group-hover:translate-x-3PX mt-1 size-[0.25lh] rotate-180 transition-transform"
                />
              </Link>
            </h3>

            <p className="mt-1">最近更新された記事の一覧です。</p>

            <ul
              className={clsx([
                'w640:grid-cols-3 w640:text-base w640:gap-y-[calc(var(--spacing-paragraph)+0.65625em)] w640:gap-x-24PX',
                'gap-x-16PX gap-y-paragraph text-14px w500:grid-cols-2 grid',
                // 1.875の875*0.75
                'mt-[calc(var(--spacing-paragraph)+0.65625em)]',
              ])}
            >
              <ArticleListForTop />
            </ul>

            <div className="mt-12">
              <ArticleCategoryLinkList />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
