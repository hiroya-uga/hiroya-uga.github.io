import { BreadcrumbList, ListItem, WithContext } from 'schema-dts';

import { URL_ORIGIN } from '@/constants/meta';
import { BreadcrumbItem, buildBreadcrumbsFromPath } from '@/utils/breadcrumb';

const removeNewLinesTarget = ['name', 'title', 'description'];

type ObjectValue = Record<string, unknown>;

const isObjectValue = (value: unknown): value is ObjectValue =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const removeNewlines = (object: ObjectValue): ObjectValue => {
  return Object.fromEntries(
    Object.entries(object).map(([key, value]) => {
      if (removeNewLinesTarget.includes(key) && typeof value === 'string') {
        return [key, value.replace(/\n/g, '').trim()];
      }

      if (isObjectValue(value)) {
        return [key, removeNewlines(value)];
      }

      return [key, value];
    }),
  );
};

/**
 * 自サイトのページ URL に末尾スラッシュを補い、canonical と同じ形にする。
 * 拡張子のあるファイル URL と外部 URL はそのまま返す。
 */
const toCanonicalPageUrl = (url: string): string => {
  if (url.startsWith(`${URL_ORIGIN}/`) === false) {
    return url;
  }

  const { pathname, search, hash } = new URL(url);
  const lastSegment = pathname.split('/').at(-1) ?? '';

  if (pathname.endsWith('/') || lastSegment.includes('.')) {
    return url;
  }

  return `${URL_ORIGIN}${pathname}/${search}${hash}`;
};

const buildBreadcrumbJsonLd = (items: BreadcrumbItem[]): WithContext<BreadcrumbList> => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(({ name, url }, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: url,
  })) as ListItem[],
});

interface Props {
  data: Record<string, unknown>;
  breadcrumbs?: BreadcrumbItem[];
}

export const JsonLd = ({ data, breadcrumbs }: Readonly<Props>) => {
  const dataUrl = typeof data.url === 'string' ? toCanonicalPageUrl(data.url) : undefined;
  const sanitized = removeNewlines(dataUrl === undefined ? data : { ...data, url: dataUrl });
  const pathname = dataUrl ? dataUrl.replace(URL_ORIGIN, '').replace(/\/$/, '') : undefined;
  const resolvedBreadcrumbs = breadcrumbs ?? (pathname ? buildBreadcrumbsFromPath(pathname) : undefined);

  return (
    <>
      <script
        key="json-ld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(sanitized) }}
      />
      {resolvedBreadcrumbs && resolvedBreadcrumbs.length > 0 && (
        <script
          key="json-ld-breadcrumb"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd(resolvedBreadcrumbs)) }}
        />
      )}
    </>
  );
};
