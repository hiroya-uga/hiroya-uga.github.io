// ビルド時にしか呼ばれない関数群。クライアントサイドで実行される関数と同じファイルに置くとビルドが転ける。。

import { ARTICLE_PATH_PATTERN_LIST } from '@/constants/articles';
import { getArticleMarkdownFilePath } from '@/utils/get-article-markdown-file-path';
import fs from 'fs';
import matter from 'gray-matter';
import path from 'path';
import { cache } from 'react';
import { objectKeys } from './object-utils';

export type ArticleFrontMatter = {
  [key: string]: unknown;
} & {
  title: string;
  pathname: string;
  publishedAt: string;
  description?: string;
  ogImage?: string;
  ogImageGenerate?: boolean;
  topics?: string[];
  updatedAt?: string;
};

const readArticleFrontMatter = (articlesDir: string, filename: string, urlBase?: string): ArticleFrontMatter | null => {
  const filePath = path.join(articlesDir, filename);
  const fileContents = fs.readFileSync(filePath, 'utf8');
  const { title, publishedAt, ...rest } = matter(fileContents).data;

  if (typeof title !== 'string' || typeof publishedAt !== 'string') {
    console.error(`Invalid front matter in file: ${filename}`);
    return null;
  }

  return {
    ...rest,
    title,
    publishedAt,
    pathname: urlBase
      ? `${urlBase}/${filename.replace('.md', '')}`
      : articlesDir.replace(process.cwd(), '') + '/' + filename.replace('.md', ''),
  };
};

export async function getArticles(articlesDir: string, urlBase?: string) {
  const filenames = fs.readdirSync(articlesDir);
  const articles = filenames
    .filter((filename) => filename.endsWith('.md'))
    .map((filename) => readArticleFrontMatter(articlesDir, filename, urlBase))
    .filter((item) => item !== null)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  return articles;
}

const articlePromises = objectKeys(ARTICLE_PATH_PATTERN_LIST)
  .flatMap((category) => {
    const years = ARTICLE_PATH_PATTERN_LIST[category];
    return years.flatMap((year) => {
      return getArticles(getArticleMarkdownFilePath(category, year));
    });
  })
  .flat();

export const getAllArticles = async () =>
  (await Promise.all(articlePromises)).flat().sort((a, b) => {
    if (a.publishedAt < b.publishedAt) {
      return 1;
    }

    if (a.publishedAt > b.publishedAt) {
      return -1;
    }
    return 0;
  });

// ページ本体と ArticleListMain の両方が呼ぶため、同じ描画の中では markdown の読み込みを 1 回にする。
export const getCategoryArticles = cache(async (category: keyof typeof ARTICLE_PATH_PATTERN_LIST) =>
  (
    await Promise.all(
      ARTICLE_PATH_PATTERN_LIST[category].map((yearOrSubcategory) =>
        getArticles(getArticleMarkdownFilePath(category, yearOrSubcategory)),
      ),
    )
  ).flat(),
);

export type ArticleTagCount = { tag: string; count: number };

export const summarizeArticleTags = (articles: ArticleFrontMatter[]) => {
  const tagYearSetMap = new Map<string, Set<string>>();
  const tagCountMap = new Map<string, number>();

  for (const article of articles) {
    // generated-json/articles/ の年と揃えるため、ディレクトリ名でなく publishedAt から取る。
    const year = article.publishedAt.slice(0, 4);
    for (const tag of article.topics ?? []) {
      tagYearSetMap.set(tag, (tagYearSetMap.get(tag) ?? new Set()).add(year));
      tagCountMap.set(tag, (tagCountMap.get(tag) ?? 0) + 1);
    }
  }

  const tagYears: Record<string, string[]> = Object.fromEntries(
    [...tagYearSetMap].map(([tag, yearSet]) => [tag, [...yearSet].toSorted((a, b) => b.localeCompare(a))]),
  );
  const tagList: ArticleTagCount[] = [...tagCountMap]
    .toSorted(([tagA, countA], [tagB, countB]) => countB - countA || tagA.localeCompare(tagB, 'ja'))
    .map(([tag, count]) => ({ tag, count }));

  return { tagYears, tagList };
};
