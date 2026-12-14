import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/components/structures/ArticleListMain/ArticleListContent', () => ({
  ArticleListContent: ({ list }: { list: { pathname: string; title: string }[] }) => (
    <ul>
      {list.map((article) => (
        <li key={article.pathname}>
          <a href={article.pathname}>{article.title}</a>
        </li>
      ))}
    </ul>
  ),
}));

import { ArticleListByTag } from '@/components/pages/ArticlesCategoryPage/client/ArticleListByTag';
import { type ArticleFrontMatter } from '@/utils/ssg-articles';

const createArticle = ({
  year,
  title,
  category = 'blog',
  topics,
}: {
  year: string;
  title: string;
  category?: string;
  topics: string[];
}): ArticleFrontMatter => ({
  title,
  pathname: `/articles/${category}/${year}/${title}`,
  publishedAt: `${year}-12-01`,
  category,
  topics,
});

const JSON_BY_YEAR: Record<string, ArticleFrontMatter[]> = {
  '2026': [
    createArticle({ year: '2026', title: '2026-camera-1', topics: ['カメラ機材', '写真'] }),
    createArticle({ year: '2026', title: '2026-diary', topics: ['日記'] }),
    createArticle({ year: '2026', title: '2026-tech-camera', category: 'tech-blog', topics: ['カメラ機材'] }),
    createArticle({ year: '2026', title: '2026-camera-2', topics: ['カメラ機材'] }),
  ],
  '2025': [createArticle({ year: '2025', title: '2025-camera', topics: ['カメラ機材'] })],
};

const fetchMock = vi.fn();

const renderList = (props: Partial<Parameters<typeof ArticleListByTag>[0]> = {}) =>
  render(<ArticleListByTag category="blog" tag="カメラ機材" years={['2026', '2025']} type="thumbnail" {...props} />);

const titles = () => screen.queryAllByRole('link').map((link) => link.textContent);

const fetchedUrls = () => fetchMock.mock.calls.map(([url]) => url);

beforeEach(() => {
  fetchMock.mockReset().mockImplementation(async (url: string) => {
    const year = url.match(/(\d{4})\.json$/)?.[1] ?? '';
    return { ok: true, json: async () => JSON_BY_YEAR[year] };
  });
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ArticleListByTag', () => {
  it('表示時に最新の年の JSON だけを取得し、カテゴリとタグが一致する記事を表示する', async () => {
    renderList();

    await waitFor(() => expect(titles()).toStrictEqual(['2026-camera-1', '2026-camera-2']));
    expect(fetchedUrls()).toStrictEqual(['/generated-json/articles/2026.json']);
  });

  it('初回の読み込み中はボタンを出さず、読み込み中のアイコンを表示する', async () => {
    let resolveFetch: (value: unknown) => void = () => {};
    fetchMock.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        }),
    );
    renderList();

    expect(screen.getByRole('img', { name: '読み込み中' })).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();

    resolveFetch({ ok: true, json: async () => JSON_BY_YEAR['2026'] });

    expect(await screen.findByRole('button', { name: 'さらに読み込む' })).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: '読み込み中' })).not.toBeInTheDocument();
  });

  it('2 回目以降の読み込み中は、アイコンでなくボタンを読み込み中にする', async () => {
    renderList();
    const button = await screen.findByRole('button', { name: 'さらに読み込む' });
    let resolveFetch: (value: unknown) => void = () => {};
    fetchMock.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        }),
    );
    await userEvent.click(button);

    expect(screen.getByRole('button', { name: '読み込み中' })).toHaveAttribute('aria-disabled', 'true');

    resolveFetch({ ok: true, json: async () => JSON_BY_YEAR['2025'] });

    await waitFor(() => expect(titles()).toHaveLength(3));
  });

  it('初回の表示ではフォーカスを動かさない', async () => {
    renderList();

    await waitFor(() => expect(titles()).toHaveLength(2));
    expect(document.body).toHaveFocus();
  });

  it('押すと次の年の JSON を 1 つだけ取得して追加し、追加した先頭のリンクにフォーカスを移す', async () => {
    renderList();
    await userEvent.click(await screen.findByRole('button', { name: 'さらに読み込む' }));

    await waitFor(() => expect(titles()).toStrictEqual(['2026-camera-1', '2026-camera-2', '2025-camera']));
    expect(fetchedUrls()).toStrictEqual(['/generated-json/articles/2026.json', '/generated-json/articles/2025.json']);
    expect(screen.getByRole('link', { name: '2025-camera' })).toHaveFocus();
  });

  it('すべての年を取得するとボタンを消す', async () => {
    renderList({ years: ['2026'] });

    await waitFor(() => expect(titles()).toHaveLength(2));
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('年が渡されなければ取得せず、該当なしと表示する', () => {
    renderList({ years: [] });

    expect(screen.getByText('該当する記事はありません。')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('取得に失敗するとエラーを表示し、再度押すと失敗した年から取得し直す', async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, status: 500 });
    renderList();

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        '記事を読み込めませんでした。時間をおいて再度お試しください。',
      ),
    );

    await userEvent.click(screen.getByRole('button', { name: 'さらに読み込む' }));

    await waitFor(() => expect(titles()).toStrictEqual(['2026-camera-1', '2026-camera-2']));
    expect(screen.getByRole('alert')).toBeEmptyDOMElement();
    expect(fetchedUrls()).toStrictEqual(['/generated-json/articles/2026.json', '/generated-json/articles/2026.json']);
  });
});
