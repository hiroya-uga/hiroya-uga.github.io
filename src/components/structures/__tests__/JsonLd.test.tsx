import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { URL_ORIGIN } from '@/constants/meta';

import { JsonLd } from '../JsonLd';

const renderJsonLd = (data: Record<string, unknown>) => {
  const { container } = render(<JsonLd data={data} />);

  return [...container.querySelectorAll('script[type="application/ld+json"]')].map((script) =>
    JSON.parse(script.textContent ?? ''),
  );
};

describe('JsonLd', () => {
  it('末尾スラッシュのない自サイトの url は、canonical と同じ末尾スラッシュ付きで出力される', () => {
    const [data] = renderJsonLd({ '@type': 'WebApplication', url: `${URL_ORIGIN}/tools/vnux` });

    expect(data).toStrictEqual({ '@type': 'WebApplication', url: `${URL_ORIGIN}/tools/vnux/` });
  });

  it('末尾スラッシュ付きの url はそのまま出力される', () => {
    const [data] = renderJsonLd({ '@type': 'TechArticle', url: `${URL_ORIGIN}/articles/tech-blog/` });

    expect(data).toStrictEqual({ '@type': 'TechArticle', url: `${URL_ORIGIN}/articles/tech-blog/` });
  });

  it('拡張子のある url と外部サイトの url は変更されない', () => {
    const [fileData] = renderJsonLd({ url: `${URL_ORIGIN}/favicon.png` });
    const [externalData] = renderJsonLd({ url: 'https://example.com/tools/vnux' });

    expect(fileData).toStrictEqual({ url: `${URL_ORIGIN}/favicon.png` });
    expect(externalData).toStrictEqual({ url: 'https://example.com/tools/vnux' });
  });

  it('url から生成されるパンくずの各項目は末尾スラッシュ付きになる', () => {
    const [, breadcrumb] = renderJsonLd({ url: `${URL_ORIGIN}/tools/vnux` });

    expect(breadcrumb.itemListElement.map((item: { item: string }) => item.item)).toStrictEqual([
      `${URL_ORIGIN}/`,
      `${URL_ORIGIN}/tools/`,
      `${URL_ORIGIN}/tools/vnux/`,
    ]);
  });
});
