import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ArticleTagLinkList } from '@/components/structures/ArticleListMain/parts/ArticleTagLinkList';

const TAG_LIST = [
  { tag: 'カメラ機材', count: 3 },
  { tag: '日記', count: 1 },
];

describe('ArticleTagLinkList', () => {
  it('各タグをカテゴリトップの tag クエリ付き URL へのリンクにし、件数を添える', () => {
    render(<ArticleTagLinkList category="blog" tagList={TAG_LIST} />);

    // 末尾スラッシュは next.config の trailingSlash 次第で、テスト環境では付かないため比較しない。
    const url = new URL(
      screen.getByRole('link', { name: 'カメラ機材' }).getAttribute('href') ?? '',
      'https://example.com',
    );
    expect(url.pathname.replace(/\/$/, '')).toBe('/articles/blog');
    expect(url.searchParams.get('tag')).toBe('カメラ機材');
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toStrictEqual([
      'カメラ機材（3）',
      '日記（1）',
    ]);
  });

  it('currentTag のタグはリンクにせず、件数込みのテキストに aria-current="page" を付ける', () => {
    render(<ArticleTagLinkList category="blog" tagList={TAG_LIST} currentTag="カメラ機材" />);

    expect(screen.queryByRole('link', { name: /カメラ機材/ })).not.toBeInTheDocument();
    expect(screen.getByText('カメラ機材（3）')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: '日記' })).not.toHaveAttribute('aria-current');
  });

  it('currentTag 以外のリンクは件数を aria-describedby で説明として関連付ける', () => {
    render(<ArticleTagLinkList category="blog" tagList={TAG_LIST} currentTag="カメラ機材" />);

    expect(screen.getByRole('link', { name: '日記' })).toHaveAccessibleDescription('（1）');
  });
});
