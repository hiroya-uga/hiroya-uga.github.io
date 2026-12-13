/**
 * 公開中の記事の frontmatter を、公開年ごとの JSON にまとめて public/generated-json/articles/ に書き出す。
 * 出力: `public/generated-json/articles/<publishedAt の年>.json`
 * 公開対象は ARTICLE_PATH_PATTERN_LIST に載っているディレクトリだけ。
 * predev / prebuild で実行する。
 */
import fs from 'fs';
import matter from 'gray-matter';
import path from 'path';
import { fileURLToPath } from 'url';
// サイト側と同じ公開判定にするため、定数を複製せず直接読む（Node の型除去で .ts を import できる）。
import { ARTICLE_PATH_PATTERN_LIST } from '../src/constants/articles.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const articlesDir = path.join(root, 'articles');
const outputDir = path.join(root, 'public', 'generated-json', 'articles');

const FRONTMATTER_KEYS = ['title', 'publishedAt', 'updatedAt', 'description', 'topics', 'ogImage'];

/** @type {Map<string, Record<string, unknown>[]>} */
const articlesByYear = new Map();

for (const [category, subDirs] of Object.entries(ARTICLE_PATH_PATTERN_LIST)) {
  for (const subDir of subDirs) {
    const dirPath = path.join(articlesDir, category, subDir);
    if (!fs.existsSync(dirPath)) continue;

    for (const file of fs.readdirSync(dirPath)) {
      if (!file.endsWith('.md')) continue;

      const { data } = matter(fs.readFileSync(path.join(dirPath, file), 'utf-8'));
      if ('title' in data === false || 'publishedAt' in data === false) {
        console.error(`Invalid front matter in file: ${category}/${subDir}/${file}`);
        continue;
      }

      // title の `\n` は表示用の改行なので、サイトの `<title>` と同じく取り除く。
      const article = {
        pathname: `/articles/${category}/${subDir}/${file.replace(/\.md$/, '')}`,
        category,
        ...Object.fromEntries(
          FRONTMATTER_KEYS.filter((key) => key in data).map((key) => [
            key,
            key === 'title' ? String(data[key]).replaceAll('\n', '') : data[key],
          ]),
        ),
      };

      // gunpla/hg のように年でないディレクトリもあるため、年は publishedAt から取る。
      const year = String(data.publishedAt).slice(0, 4);
      articlesByYear.set(year, [...(articlesByYear.get(year) ?? []), article]);
    }
  }
}

fs.rmSync(outputDir, { recursive: true, force: true });
fs.mkdirSync(outputDir, { recursive: true });

for (const [year, articles] of articlesByYear) {
  const sorted = articles.toSorted((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)));
  fs.writeFileSync(path.join(outputDir, `${year}.json`), `${JSON.stringify(sorted, null, 2)}\n`);
}

console.log(`✓ Articles JSON generated: ${[...articlesByYear.keys()].toSorted().join(', ')}`);
