import {
  ArticleCodeBlockSwitchActivator,
  ArticleCodeHighlightActivator,
  ArticleFootNoteActivator,
  ArticleImageDiffViewerActivator,
  ArticleInformation,
  ArticleSpeculationRulesActivator,
  ArticleTOC,
  ArticleTwitterActivator,
  ArticleYoutubeManager,
} from '@/components/structures/ArticleMain/ArticleMainClient';

import styles from '@/components/structures/ArticleMain/ArticleMain.module.css';
import { ArticleCategory } from '@/constants/articles';
import { ARTICLE_MAIN_ID, FOOTNOTES_HEADING_ID } from '@/constants/id';
import clsx from 'clsx';
import Link from 'next/link';

const getSpeculationRules = (selector: string) =>
  JSON.stringify({
    prerender: [
      {
        where: {
          and: [{ selector_matches: `.${selector} a[href^='/']` }, { not: { selector_matches: '[rel~=nofollow]' } }],
        },
        eagerness: 'immediate',
      },
    ],
  });

type Props = {
  post: {
    meta: {
      [key: string]: unknown;
      title?: string;
      publishedAt?: string;
      updatedAt?: string;
      topics?: string[];
    };
    toc: string;
    content: string | Promise<string>;
    footnotes: [string, { html: string | Promise<string> }][];
  };
  category: ArticleCategory;
};

export const ArticleMain = async ({ post, category }: Props) => {
  const hasTags = Array.isArray(post.meta.topics) && 0 < post.meta.topics.length;
  const hasToc = post.toc;

  return (
    <article className={styles.root}>
      <div className={clsx(styles.hero, 'w640:mb-14 w640:mt-8 mb-8')}>
        <div
          className={clsx([
            '@container mx-auto text-center',
            hasTags === true && 'w640:pt-20 pt-12',
            hasTags === false && 'w640:py-20 py-12',
          ])}
        >
          <h1
            className={clsx([
              styles.h1,
              'wrap-anywhere w640:text-4xl w640:px-content-inline w1520:pl-10 px-2 text-2xl',
              post.meta.title?.endsWith('。') && 'w800:pl-[0.5em]',
            ])}
          >
            {post.meta.title?.split('\n').map((title, index) => {
              const key = `${title}-${index}`;

              return (
                <span key={key} className="w400:inline-block w400:whitespace-pre-wrap last:inline-block">
                  {/* {title.split('`').map((part, partIndex) => {
                      if (part === '') {
                        return null;
                      }

                      if (partIndex % 2 === 0) {
                        return <span key={partIndex}>{part}</span>;
                      }
                      return <code key={partIndex}>{part}</code>;
                    })}
                     */}
                  {title}
                </span>
              );
            })}
          </h1>
          <ArticleInformation publishedAt={post.meta.publishedAt} updatedAt={post.meta.updatedAt} />
        </div>
        {hasTags && (
          <div className="w640:mt-13.5 mt-5 flex flex-wrap justify-end px-2 pb-1 text-right text-xs">
            {/* <p>この記事のテーマ：</p> */}
            <ul className="text-secondary flex flex-wrap justify-end gap-2">
              {post.meta.topics?.map((tag: string) => (
                <li key={tag}>
                  <Link
                    href={{
                      pathname: `/articles/${category}`,
                      query: { tag },
                    }}
                    className="text-inherit no-underline hover:underline"
                  >
                    #{tag}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div
        className={clsx([
          'px-content-inline w1024:pl-10',
          // 見出しのパーマリンク分の錯視対応
          '[--diff:1rem]',
        ])}
      >
        <div
          className={clsx([
            'max-w-(--x-max-width) mx-auto',
            hasToc && 'w1280:max-w-none w1280:grid w1280:grid-cols-[1fr_calc(var(--x-max-width)+var(--diff))_1fr]',
          ])}
        >
          {hasToc && <ArticleTOC toc={post.toc} />}
          <div
            id={ARTICLE_MAIN_ID}
            className={clsx(
              styles.container,
              'w800:text-lg',
              hasToc && 'w1280:col-start-2 w1280:col-end-3 w1280:row-start-1 w1280:row-end-2 w1280:pr-[var(--diff)]',
            )}
          >
            {/* CodePen埋め込みのiframeはhydration前にloadが完了し得る。その場合inline onloadがdata-loadingとonload属性を外すため、サーバーHTMLと差分が出る。差分は意図した挙動なので警告だけ抑止する */}
            <div
              className={styles.article}
              suppressHydrationWarning
              dangerouslySetInnerHTML={{
                __html: (await post.content)
                  .replaceAll(
                    '<blockquote class="twitter-tweet">',
                    '<blockquote class="twitter-tweet" data-theme="dark">',
                  )
                  // script要素はArticleTwitterActivatorで動的に読み込むため、ここでは削除しておく（hydration mismatch防止）
                  .replaceAll(/<script\b[^>]*src="https:\/\/platform\.twitter\.com\/widgets\.js"[^>]*><\/script>/g, ''),
              }}
            />
            {0 < post.footnotes.length && (
              <section role="note" className="empty:hidden" aria-labelledby={FOOTNOTES_HEADING_ID}>
                <div className="heading-wrapper">
                  <h2 id={FOOTNOTES_HEADING_ID}>脚注</h2>
                  <a href={`#${FOOTNOTES_HEADING_ID}`} className="anchor" title="ページ内リンク">
                    <span>「脚注」へのパーマリンク</span>
                  </a>
                </div>
                <ul className="grid grid-cols-[auto_1fr] gap-x-1 gap-y-2 text-sm">
                  {post.footnotes.map(async ([id, { html }]) => (
                    <li key={id} id={`note-${id}`} className="col-start-1 col-end-3 grid grid-cols-subgrid">
                      <span className="whitespace-nowrap font-mono">
                        <a href={`#ref-${id}`} title={`本文の[^${id}]へ戻る`}>{`[^${id}]`}</a>:
                      </span>
                      <span dangerouslySetInnerHTML={{ __html: await html }} />
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
          <ArticleImageDiffViewerActivator />
          <ArticleFootNoteActivator />
          <ArticleCodeHighlightActivator />
          <ArticleCodeBlockSwitchActivator />
          <ArticleSpeculationRulesActivator rules={getSpeculationRules(styles.article)} />
          <ArticleYoutubeManager />
          <ArticleTwitterActivator />
        </div>
      </div>
    </article>
  );
};
