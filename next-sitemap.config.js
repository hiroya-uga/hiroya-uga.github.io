const fs = require('node:fs');
const path = require('node:path');

const ARTICLES_JSON_DIR = path.join(__dirname, 'public', 'generated-json', 'articles');

/**
 * 記事の pathname（末尾スラッシュなし）から、最終更新日時（ISO 8601）を引く Map を作る。
 * `generate-articles-json.mjs` が `next-sitemap` より先に出力した JSON を読む。
 */
const buildArticleLastmodMap = () => {
  const lastmodMap = new Map();

  for (const file of fs.readdirSync(ARTICLES_JSON_DIR)) {
    if (file.endsWith('.json') === false) {
      continue;
    }

    const articles = JSON.parse(fs.readFileSync(path.join(ARTICLES_JSON_DIR, file), 'utf8'));

    for (const article of articles) {
      lastmodMap.set(article.pathname, new Date(article.updatedAt ?? article.publishedAt).toISOString());
    }
  }

  return lastmodMap;
};

const articleLastmodMap = buildArticleLastmodMap();

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: 'https://uga.dev',
  generateRobotsTxt: true,
  sitemapSize: 7000,
  // noindexのページを載せると、sitemapとインデックス方針が食い違う
  exclude: ['*/opengraph-image-*', '*/opengraph-image.jpg', '/config', '/demo', '/demo/*'],
  outDir: 'public',
  // 全URLにビルド時刻が入ると、Googleは lastmod を正確と判定せず使わない
  autoLastmod: false,
  transform: async (config, loc) => ({
    loc,
    // 記事以外は正確な更新日を持たないため、lastmod を出さない
    lastmod: articleLastmodMap.get(loc.replace(/\/$/, '')),
    changefreq: config.changefreq,
    priority: config.priority,
    alternateRefs: config.alternateRefs ?? [],
    trailingSlash: config.trailingSlash,
  }),
};
