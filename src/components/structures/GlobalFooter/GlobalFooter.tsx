'use client';

import { Picture } from '@/components/ui/features/Picture';
import clsx from 'clsx';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { SvgIcon } from '@/components/ui/media/SvgIcon';
import { FOOTER_LINK_LIST } from '@/constants/link-list';
import { SITE_NAME } from '@/constants/meta';
import { SNS_LINKS } from '@/constants/sns';

import styles from '@/components/structures/GlobalFooter/GlobalFooter.module.css';
import { BREADCRUMB_LABEL, OPEN_NEW_TAB } from '@/constants/messages';
import { Lang } from '@/types/lang';
import { Breadcrumb } from './parts';

type Props = {
  additionalBreadcrumbs?: { title: string; href: string }[];
  currentPageTitle?: string;
};

const i18n = {
  ja: {
    breadcrumb: BREADCRUMB_LABEL.ja,
    snsLinks: 'SNSリンク',
  },
  en: {
    breadcrumb: BREADCRUMB_LABEL.en,
    snsLinks: 'SNS Links',
  },
} satisfies Record<Lang, unknown>;

export const GlobalFooter = ({ additionalBreadcrumbs, currentPageTitle }: Props) => {
  const pathname = usePathname();
  const isTop = pathname === '/';
  const lang = pathname.endsWith('/en/') ? 'en' : 'ja';

  const t = i18n[lang];

  return (
    <>
      {isTop || (
        <Breadcrumb
          label={t.breadcrumb}
          additionalBreadcrumbs={additionalBreadcrumbs}
          currentPageTitle={currentPageTitle}
        />
      )}
      {/* Linkコンポーネントを使うと別レイアウト階層に移動した時に layout.css が引き継がれてしまう */}
      <footer className={clsx(['pwa:hidden', isTop ? 'relative' : styles.root])}>
        <div
          className={clsx([
            isTop ? 'bg-primary px-content-inline' : 'bg-(--x-color-background-footer) text-(--x-color-text-footer)',
          ])}
        >
          {!isTop && (
            <div className="w1024:px-content-inline">
              <div className="max-w-structure bg-secondary relative mx-auto overflow-x-clip">
                <div className="w1024:absolute w1024:bottom-full w1024:right-[-12px] w1024:py-1 mx-auto py-4 text-center">
                  {/* m-0 for bootstrap pages */}
                  <ul
                    className="w1024:justify-end w1024:gap-2 m-0 flex flex-wrap items-center justify-center gap-4 dark:invert"
                    aria-label={t.snsLinks}
                  >
                    {SNS_LINKS.map(({ href, alt, ...props }) => {
                      return (
                        <li key={href}>
                          <a
                            href={href}
                            className="transition-bg group block rounded-xl p-3 [corner-shape:squircle] hover:bg-gray-200"
                          >
                            <Picture {...props} alt={alt} className="size-7" />
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </div>
          )}
          <div className={clsx(!isTop && 'px-content-inline')}>
            <div
              className={clsx(
                // Articleページのゲージ分を含む padding-bottom が必要
                'mx-auto flow-root',
                'w768:flex w768:flex-wrap w768:justify-center w768:gap-6',
                isTop
                  ? ['max-w-content border-t-secondary mx-auto border-t py-12', 'w640:pt-32']
                  : ['max-w-structure py-12', 'w768:pb-20 w768:pt-7'],
              )}
            >
              <ul className="w768:flex w768:grow w768:flex-wrap w768:justify-start w768:gap-y-2 text-xs">
                {FOOTER_LINK_LIST.map(({ href, label, target }, index) => {
                  const className = clsx([
                    "w768:float-none w768:p-0 after:mx-10PX float-left py-1 after:content-['|']",
                    index === FOOTER_LINK_LIST.length - 1 && 'w768:after:hidden',
                  ]);

                  return (
                    <li key={href} className={className}>
                      <Link
                        href={href}
                        className={clsx([
                          'text-inherit [--x-fill:var(--x-color-text-footer)]',
                          isTop ? 'w640:[--x-fill:var(--text-color)]' : 'outline-white!',
                        ])}
                        target={target}
                        rel={target === '_blank' ? 'noopener noreferrer' : undefined}
                      >
                        {label[lang]}{' '}
                        {target === '_blank' ? (
                          <span className="mb-1px relative ml-[0.2em] inline-block size-[1em] align-middle">
                            <SvgIcon name="new-tab" alt={OPEN_NEW_TAB[lang]} />
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <p className="-top-1px w768:float-none w768:h-auto relative float-left grid h-[1.90625rem] place-items-center text-center text-xs">
                {/* text-[100%] for bootstrap pages */}
                <small className="text-[100%]">&copy; {SITE_NAME}</small>
              </p>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};
