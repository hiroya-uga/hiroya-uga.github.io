import { useId } from 'react';

interface Bookmark {
  href: string;
  title: string;
  hrefLang?: string;
  japanese?: string;
}

const bookmarks: Bookmark[] = [
  {
    href: 'https://wicg.github.io/aom/',
    hrefLang: 'en',
    title: 'The Accessibility Object Model (AOM)',
    japanese: 'https://masup9.github.io/aom/',
  },
  {
    href: 'https://www.w3.org/TR/accname-1.1/',
    hrefLang: 'en',
    title: 'Accessible Name and Description Computation 1.1',
    japanese: 'https://momdo.github.io/accname-1.1/',
  },
  {
    href: 'https://html.spec.whatwg.org/multipage/',
    hrefLang: 'en',
    title: 'HTML Living Standard',
    japanese: 'https://momdo.github.io/html/',
  },
  {
    href: 'https://www.w3.org/TR/wai-aria-1.2/',
    hrefLang: 'en',
    title: 'Accessible Rich Internet Applications (WAI-ARIA) 1.2',
    japanese: 'https://momdo.github.io/wai-aria-1.2/',
  },
  {
    href: 'https://www.w3.org/TR/html-aria/',
    hrefLang: 'en',
    title: 'ARIA in HTML',
    japanese: 'https://momdo.github.io/html-aria/',
  },
  {
    href: 'https://w3c.github.io/wcag/guidelines/22/',
    hrefLang: 'en',
    title: 'Web Content Accessibility Guidelines (WCAG) 2.2',
    japanese: 'https://waic.jp/translations/WCAG22/',
  },
  {
    href: 'https://www.w3.org/TR/wcag-3.0/',
    hrefLang: 'en',
    title: 'W3C Accessibility Guidelines (WCAG) 3.0',
  },
  {
    href: 'https://www.w3.org/TR/html-aam-1.0/',
    hrefLang: 'en',
    title: 'HTML Accessibility API Mappings 1.0',
  },
  {
    href: 'https://www.w3.org/WAI/ARIA/apg/',
    hrefLang: 'en',
    title: 'ARIA Authoring Practices Guide (APG)',
  },
  {
    href: 'https://www.w3.org/WAI/tutorials/images/decision-tree/',
    hrefLang: 'en',
    title: 'An alt Decision Tree',
    japanese: 'https://www.w3.org/WAI/tutorials/images/decision-tree/ja',
  },
  {
    href: 'https://www.w3.org/Provider/Style/URI.html',
    hrefLang: 'en',
    title: "Hypertext Style: Cool URIs don't change.",
    japanese: 'https://www.kanzaki.com/docs/Style/URI.html',
  },
  {
    href: 'https://a11ysupport.io/',
    hrefLang: 'en',
    title: 'Accessibility Support',
  },
  {
    href: 'https://github.com/tc39/proposals',
    hrefLang: 'en',
    title: 'TC39/Proposals',
  },
  {
    href: 'https://www.w3.org/WAI/standards-guidelines/act/rules/',
    hrefLang: 'en',
    title: 'All ACT Rules',
  },
];

const getTld = (href: string) => {
  const { hostname } = new URL(href);

  if (hostname.endsWith('.co.jp')) {
    return hostname.split('.').slice(-3).join('.');
  }

  return hostname.split('.').slice(-2).join('.');
};

const linkList = bookmarks.toSorted((a, b) => {
  const aHost = getTld(a.href);
  const bHost = getTld(b.href);

  if (aHost === bHost) {
    return a.title.localeCompare(b.title);
  }
  return aHost.localeCompare(bHost);
});

export const BookMarkSection = () => {
  const id = useId();

  return (
    <>
      <h2>Bookmarks</h2>

      <p>外部サイトへのリンク集です。</p>

      <ul className="@container w500:grid-cols-2 w640:mt-7 w768:grid-cols-3 gap-16PX mt-3.5 grid">
        {linkList.map(({ title, href, japanese, ...prop }) => {
          return (
            <li
              key={href}
              className="min-h-60px bg-secondary px-12PX pt-8PX pb-10px grid grid-rows-[auto_1fr_auto] rounded-md"
            >
              <div className="text-14px">
                <a href={href} {...prop} className="group font-bold no-underline" aria-describedby={`${id}-${title}`}>
                  <span aria-hidden="true" className="mr-8PX select-none">
                    🔗
                  </span>
                  <span className="group-hover:underline">{title}</span>
                </a>
                {japanese && (
                  <span className="ml-8PX">
                    [
                    <a href={japanese} className="no-underline hover:underline" aria-label={`日本語訳：${title}`}>
                      日本語訳
                    </a>
                    ]
                  </span>
                )}
              </div>
              <div className="text-secondary text-10px break-all no-underline">{new URL(href).hostname}</div>
            </li>
          );
        })}
      </ul>
    </>
  );
};
