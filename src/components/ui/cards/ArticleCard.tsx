'use client';

import { Picture } from '@/components/ui/features/Picture';
import { LoadingIcon } from '@/components/ui/media/LoadingIcon';
import { resolveArticleImagePath, resolveCategoryName } from '@/utils/articles';
import { formattedDateString } from '@/utils/formatter';
import { ArticleFrontMatter } from '@/utils/ssg-articles';
import clsx from 'clsx';
import Link from 'next/link';
import { useId } from 'react';

type Props = {
  type?: 'default' | 'compact';
  article: ArticleFrontMatter;
};

export const ArticleCard = ({ type = 'default', article }: Readonly<Props>) => {
  const prefix = useId();
  const titleId = `${prefix}-${article.pathname}-title`;
  const categoryId = `${prefix}-${article.pathname}-category`;
  const topicId = `${prefix}-${article.pathname}-topic`;
  const timeId = `${prefix}-${article.pathname}-time`;

  const [, , category, year] = article.pathname.split('/');
  const thumbnailImagePath = article.ogImage
    ? resolveArticleImagePath({
        imagePath: article.ogImage,
        category,
        year,
      })
    : null;

  const isCompact = type === 'compact';

  return (
    <Link
      href={article.pathname}
      className="group grid grid-rows-[auto_1fr] rounded-md no-underline"
      aria-labelledby={titleId}
      aria-describedby={isCompact ? `${categoryId} ${timeId}` : `${categoryId} ${topicId} ${timeId}`}
    >
      <div className={clsx(['relative z-0 overflow-clip rounded-md', isCompact ? 'aspect-3/1' : 'aspect-video'])}>
        {thumbnailImagePath ? (
          <>
            <Picture
              src={thumbnailImagePath}
              alt=""
              width={1200}
              height={630}
              className="block size-full object-cover transition-[opacity,scale] group-hover:scale-105"
              priority
            />
            <span className="starting:opacity-0 delay-600 absolute inset-0 -z-10 m-auto grid place-items-center transition-opacity">
              <LoadingIcon alt="" />
            </span>
          </>
        ) : (
          <div
            className="bg-primary before:bg-primary relative z-0 size-full text-[40px] before:absolute before:inset-0 before:z-[-1] before:mix-blend-screen dark:before:mix-blend-color-dodge"
            aria-hidden="true"
          >
            <span className="group-hover:scale-120 absolute inset-0 m-auto size-fit transition-[scale]">✍️</span>
          </div>
        )}

        <div
          className={clsx([
            'text-secondary right-5PX top-5PX bg-primary absolute rounded-sm leading-none',
            isCompact ? 'py-3PX px-4PX text-10px' : 'text-12px pt-1.25 p-1',
          ])}
          id={categoryId}
        >
          {resolveCategoryName(category)}
        </div>
      </div>

      <div className={clsx(['px-1PX pt-3', isCompact && 'grid grid-rows-[1fr_auto]'])}>
        <div className="pb-1 leading-snug [word-break:auto-phrase] group-hover:underline" id={titleId}>
          {article.title.replaceAll('\n', '')}
        </div>

        {isCompact ? null : (
          <div className="text-secondary text-12px" id={topicId}>
            {article.topics?.map?.((tag: string) => `#${tag}`).join(' ')}
          </div>
        )}

        <time
          dateTime={article.publishedAt}
          className={clsx(['text-primary pb-2PX block', isCompact ? 'text-10px' : 'text-12px'])}
          id={timeId}
        >
          {formattedDateString(new Date(article.publishedAt))}
        </time>
      </div>
    </Link>
  );
};
