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

import { ArticleListWithLoadMore } from '@/components/pages/ArticlesPage/client/ArticleListWithLoadMore';
import { ArticleFrontMatter } from '@/utils/ssg-articles';

const createArticle = (year: string, index: number): ArticleFrontMatter => ({
  title: `${year}-${index}`,
  pathname: `/articles/blog/${year}/${index}`,
  publishedAt: `${year}-12-${String(30 - index).padStart(2, '0')}`,
});

const JSON_BY_YEAR: Record<string, ArticleFrontMatter[]> = {
  '2026': [createArticle('2026', 1), createArticle('2026', 2), createArticle('2026', 3)],
  '2025': [createArticle('2025', 1), createArticle('2025', 2)],
  '2024': [createArticle('2024', 1)],
};

const YEARS = ['2026', '2025', '2024'];
const TOTAL_COUNT = 6;

const fetchMock = vi.fn();

const renderList = (props: Partial<Parameters<typeof ArticleListWithLoadMore>[0]> = {}) =>
  render(
    <ArticleListWithLoadMore
      initialList={JSON_BY_YEAR['2026'].slice(0, 2)}
      years={YEARS}
      totalCount={TOTAL_COUNT}
      pageSize={2}
      {...props}
    />,
  );

const titles = () => screen.getAllByRole('link').map((link) => link.textContent);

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

describe('ArticleListWithLoadMore', () => {
  it('初期表示ではサーバーから渡された記事だけを表示し、JSON を取得しない', () => {
    renderList();

    expect(titles()).toStrictEqual(['2026-1', '2026-2']);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('押すと、初期表示と重複する記事を除いて次の pageSize 件を追加する', async () => {
    renderList();
    await userEvent.click(screen.getByRole('button', { name: 'さらに読み込む' }));

    await waitFor(() => expect(titles()).toStrictEqual(['2026-1', '2026-2', '2026-3', '2025-1']));
    expect(fetchedUrls()).toStrictEqual(['/generated-json/articles/2026.json', '/generated-json/articles/2025.json']);
  });

  it('取得済みの年の JSON は再取得しない', async () => {
    renderList();
    const button = screen.getByRole('button', { name: 'さらに読み込む' });
    await userEvent.click(button);
    await waitFor(() => expect(titles()).toHaveLength(4));
    await userEvent.click(button);

    await waitFor(() => expect(titles()).toHaveLength(6));
    expect(fetchedUrls()).toStrictEqual([
      '/generated-json/articles/2026.json',
      '/generated-json/articles/2025.json',
      '/generated-json/articles/2024.json',
    ]);
  });

  it('全件を表示するとボタンを消す', async () => {
    renderList({ pageSize: 10 });
    await userEvent.click(screen.getByRole('button', { name: 'さらに読み込む' }));

    await waitFor(() => expect(titles()).toHaveLength(TOTAL_COUNT));
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('JSON の記事数が totalCount に満たなくても、取得し尽くしたらボタンを消す', async () => {
    renderList({ pageSize: 10, totalCount: TOTAL_COUNT + 1 });
    await userEvent.click(screen.getByRole('button', { name: 'さらに読み込む' }));

    await waitFor(() => expect(titles()).toHaveLength(TOTAL_COUNT));
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('追加した記事の先頭のリンクにフォーカスを移す', async () => {
    renderList();
    await userEvent.click(screen.getByRole('button', { name: 'さらに読み込む' }));

    await waitFor(() => expect(screen.getByRole('link', { name: '2026-3' })).toHaveFocus());
  });

  it('取得に失敗するとエラーを表示し、再度押すと失敗した年から取得し直す', async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, status: 500 });
    renderList();
    const button = screen.getByRole('button', { name: 'さらに読み込む' });
    await userEvent.click(button);

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        '記事を読み込めませんでした。時間をおいて再度お試しください。',
      ),
    );
    expect(titles()).toStrictEqual(['2026-1', '2026-2']);

    await userEvent.click(button);

    await waitFor(() => expect(titles()).toStrictEqual(['2026-1', '2026-2', '2026-3', '2025-1']));
    expect(screen.getByRole('alert')).toBeEmptyDOMElement();
    expect(fetchedUrls()).toStrictEqual([
      '/generated-json/articles/2026.json',
      '/generated-json/articles/2026.json',
      '/generated-json/articles/2025.json',
    ]);
  });

  it('読み込み中は aria-disabled になり、ボタン名が「読み込み中」になり、連打しても取得は 1 回にまとめる', async () => {
    let resolveFetch: (value: unknown) => void = () => {};
    fetchMock.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        }),
    );
    renderList({ pageSize: 1 });
    const button = screen.getByRole('button', { name: 'さらに読み込む' });
    await userEvent.click(button);
    await userEvent.click(button);

    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveAccessibleName('読み込み中');

    resolveFetch({ ok: true, json: async () => JSON_BY_YEAR['2026'] });

    await waitFor(() => expect(titles()).toHaveLength(3));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
