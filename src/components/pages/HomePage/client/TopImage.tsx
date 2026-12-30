'use client';

import { Picture } from '@/components/ui/features/Picture';
import { LoadingIcon } from '@/components/ui/media/LoadingIcon';
import { getDotDateString, getIsoDateString } from '@/utils/formatter';
import clsx from 'clsx';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { PhotoData, photoDataList } from '../constants';
import { TopImageGalleryProps } from './TopImageGallery';

const Spec = ({ spec }: { spec: string }) => {
  if (!spec) {
    return null;
  }

  const array = spec.split('+');
  const lens = array.shift()?.trim();
  const other = array.join('+').trim();

  if (lens && other) {
    return (
      <>
        {lens} <span className="inline-block"> + {other}</span>
      </>
    );
  }

  return <>{lens}</>;
};

const generateRandomArray = () => {
  if (process.env.NODE_ENV !== 'production') {
    return photoDataList;
  }

  const indexes = Array.from({ length: photoDataList.length }, (_, i) => i);

  for (let i = indexes.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indexes[i], indexes[j]] = [indexes[j], indexes[i]];
  }

  return indexes.map((index) => photoDataList[index]);
};

const TRANSITION_DURATION = 350;

type Props = TopImageGalleryProps;

export const TopImage = ({ galleryId, galleryToggleButtonRef, galleryState, setGalleryState }: Props) => {
  const captionId = useId();

  const [shouldShowImage, setShouldShowImage] = useState(false);
  const [photoData, setPhotoData] = useState<
    | PhotoData
    | {
        error: string;
        instagram: '';
        caption: string;
        description: string;
        date: Date;
      }
    | null
  >(null);

  const isMountedRef = useRef(true);
  const isImageLoadingRef = useRef(false);
  const photoDataListRef = useRef(generateRandomArray());
  const currentIndexRef = useRef(-1);
  const setTimeoutId = useRef(-1);

  const updateImage = useCallback(() => {
    if (isImageLoadingRef.current) {
      return;
    }

    isImageLoadingRef.current = true;
    currentIndexRef.current++;

    if (photoDataListRef.current.length <= currentIndexRef.current) {
      photoDataListRef.current = generateRandomArray();
      currentIndexRef.current = 0;
    }

    setShouldShowImage(false);

    setTimeoutId.current = window.setTimeout(() => {
      const currentItem = photoDataListRef.current[currentIndexRef.current];
      setPhotoData(currentItem);
    }, TRANSITION_DURATION);
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    queueMicrotask(() => {
      updateImage();
    });

    return () => {
      isMountedRef.current = false;
      isImageLoadingRef.current = false;
      clearTimeout(setTimeoutId.current);
    };
  }, [updateImage]);

  const show = () => {
    isImageLoadingRef.current = false;
    setShouldShowImage(true);
  };

  return (
    <div className="@container mx-auto mb-4 max-w-[960px]">
      <div
        role="group"
        aria-label="トップ画像"
        className="@content-px:rounded-[8px] group relative overflow-hidden"
        tabIndex={-1}
        onClick={(e) => {
          if (e.target instanceof HTMLAnchorElement || e.target instanceof HTMLButtonElement) {
            return;
          }

          e.currentTarget.focus();
        }}
      >
        <p
          className={clsx([
            'w640px:pl-14PX w640px:pr-12PX w640px:pt-10PX w640px:min-h-80PX w640px:bg-transparent w640px:bg-[linear-gradient(rgb(0_0_0/0.45),rgb(0_0_0/0.2),transparent)]',

            'px-8PX py-4PX absolute left-0 top-0 z-10 w-full -translate-y-full',

            'transition-[color,text-shadow,translate]',
            'group-focus-within:translate-y-0 group-hover:translate-y-0',
          ])}
        >
          <button
            type="button"
            className="w640px:top-8PX w640px:p-0 size-32PX p-4PX ml-auto block rounded-full outline-offset-2"
            onClick={updateImage}
          >
            <span className="border-primary bg-panel-primary hover:bg-panel-primary-hover transition-bg grid size-full place-items-center rounded-full border">
              <svg
                version="1.1"
                role="img"
                aria-label="トップ画像をランダムに切り替える"
                xmlns="http://www.w3.org/2000/svg"
                x="0px"
                y="0px"
                viewBox="0 0 512 512"
                className="w640px:size-20PX size-16PX block"
              >
                <g>
                  <path
                    d="M403.925,108.102c-27.595-27.595-62.899-47.558-102.459-56.29L304.182,0L201.946,53.867l-27.306,14.454
		l-5.066,2.654l8.076,4.331l38.16,20.542l81.029,43.602l2.277-42.859c28.265,7.546,53.438,22.53,73.623,42.638
		c29.94,29.939,48.358,71.119,48.358,116.776c0,23.407-4.843,45.58-13.575,65.687l40.37,17.532
		c11.076-25.463,17.242-53.637,17.242-83.219C465.212,198.306,441.727,145.904,403.925,108.102z"
                    style={{ fill: 'var(--color-primary)' }}
                  ></path>
                  <path
                    d="M296.256,416.151l-81.101-43.612l-2.272,42.869c-28.26-7.555-53.51-22.53-73.618-42.636
		c-29.945-29.95-48.364-71.12-48.364-116.767c0-23.427,4.844-45.522,13.576-65.697l-40.37-17.531
		c-11.076,25.53-17.242,53.723-17.242,83.228c0,57.679,23.407,110.157,61.21,147.893c27.595,27.594,62.899,47.548,102.453,56.202
		l-2.716,51.9l102.169-53.878l27.455-14.454l4.988-2.643l-7.999-4.332L296.256,416.151z"
                    style={{ fill: 'var(--color-primary)' }}
                  ></path>
                </g>
              </svg>
            </span>
          </button>
        </p>

        <figure className="bg-primary relative" aria-live="polite">
          <p className="aspect-3/2 isolate">
            {photoData && 'error' in photoData === false && (
              <Picture
                width={960}
                height={640}
                src={photoData.src}
                alt={photoData.alt}
                className={clsx([
                  'z-1 relative block size-full object-cover',
                  'starting:opacity-0 starting:invisible transition-fade duration-300',
                  shouldShowImage ? 'opacity-100' : 'opacity-0',
                  shouldShowImage ? 'visible' : 'invisible',
                ])}
                style={{ objectFit: photoData.objectFit, objectPosition: photoData.objectPosition }}
                aria-describedby={captionId}
                fetchPriority="high"
                priority
                onLoad={() => {
                  if (isMountedRef.current === false) {
                    return;
                  }
                  show();
                }}
                onError={() => {
                  if (isMountedRef.current === false) {
                    return;
                  }
                  setPhotoData({
                    error: '404 NOT FOUND',
                    instagram: '',
                    caption: 'UNKNOWN',
                    description: 'NO DATA',
                    date: new Date(),
                  });
                  show();
                }}
              />
            )}

            {photoData && 'error' in photoData && (
              <span
                className={clsx([
                  'text-middle absolute grid size-full place-items-center text-center',
                  shouldShowImage ? 'text-inherit' : 'text-transparent',
                ])}
              >
                {photoData.error}
              </span>
            )}

            {(photoData === null || 'error' in photoData === false) && (
              <span className="absolute inset-0 z-0 grid size-full place-items-center">
                <LoadingIcon alt="" />
              </span>
            )}
          </p>

          <figcaption
            className={clsx([
              'w640:py-2 w640:min-h-20 w640:pl-3 w640:pb-2.5 w640:flex w640:bg-transparent w640:items-end w640:bg-[linear-gradient(to_top,rgb(0_0_0/.45),rgb(0_0_0/.2),transparent)]',

              'absolute bottom-0 right-0 z-10 min-h-8 w-full translate-y-full bg-[#00000080] px-2 py-1 leading-[1rem] text-white mix-blend-hard-light',

              'transition-transform',
              'group-focus-within:translate-y-0 group-hover:translate-y-0',
              'focus-within:translate-y-0',
            ])}
            id={captionId}
          >
            <p
              className={clsx([
                'w640:font-thin w640:leading-snug',
                'transition-fade',
                // for Safari
                'w-[stretch]',
                shouldShowImage
                  ? [
                      'w640:text-shadow-[0_0_3px_#000000e6,0_0_3px_#000000e6,0_0_3px_#000000e6,0_0_3px_#000000e6] text-shadow-[0_0_2px_rgb(0_0_0/.9)]',
                      'visible opacity-100',
                    ]
                  : ['invisible text-transparent opacity-0'],
              ])}
            >
              <span className={clsx(['w640:text-sm', 'text-2xs block truncate'])}>
                {photoData?.caption}
                <time
                  className="w640:text-xs text-2xs ml-1 inline-block"
                  dateTime={photoData ? getIsoDateString(photoData.date) : undefined}
                >
                  {photoData && getDotDateString(photoData.date)}
                </time>
              </span>
              <span className={clsx(['w640:text-sm', 'text-2xs block truncate'])}>
                <Spec spec={photoData?.description ?? 'loading...'} />
              </span>
            </p>
          </figcaption>
        </figure>
      </div>
      <p className="w976:px-0 px-8PX mt-2 transition-[padding-inline]">
        <button
          type="button"
          className={clsx([
            'w640:text-sm',
            galleryState.shouldShow && 'invisible opacity-0',
            'bg-panel-primary text-primary hover:bg-panel-primary-hover text-2xs z-10 ml-auto block w-fit rounded-full px-3 py-1 leading-tight no-underline transition-[background-color,opacity,visibility] after:content-["↓"]',
          ])}
          onClick={() => {
            setGalleryState({ shouldShow: true, photos: photoDataListRef.current });

            queueMicrotask(() => {
              const galleryElement = document.getElementById(galleryId);

              galleryElement?.querySelector('h2')?.focus({
                preventScroll: true,
              });
              galleryElement?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
          }}
          aria-expanded={galleryState.shouldShow}
          aria-controls={galleryId}
          ref={galleryToggleButtonRef}
        >
          Gallery
        </button>
      </p>
    </div>
  );
};
