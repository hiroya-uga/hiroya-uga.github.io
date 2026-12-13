import { LoadingIcon } from '@/components/ui/media/LoadingIcon';
import { SvgIcon } from '@/components/ui/media/SvgIcon';
import clsx from 'clsx';
import { ButtonHTMLAttributes, forwardRef, Ref } from 'react';

type Props = {
  children?: React.ReactNode;
  isLoading?: boolean;
  beforeIcon?: Parameters<typeof SvgIcon>[0]['name'];
  afterIcon?: Parameters<typeof SvgIcon>[0]['name'];
} & Pick<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'onClick' | 'disabled' | 'onTouchStart'>;

const RunButtonComponent = (
  { type = 'button', children, isLoading, beforeIcon, afterIcon, disabled, ...props }: Readonly<Props>,
  ref: Ref<HTMLButtonElement>,
) => {
  if (isLoading) {
    return (
      <button {...props} type={type} ref={ref} aria-disabled="true" className="btn-run max-w-260px block">
        <span className="w-30PX my-7px mx-auto block">
          <LoadingIcon />
        </span>
      </button>
    );
  }

  return (
    <button
      {...props}
      type={type}
      ref={ref}
      aria-disabled={disabled}
      onClick={disabled ? undefined : props.onClick}
      onTouchStart={disabled ? undefined : props.onTouchStart}
      className="btn-run max-w-260px block"
    >
      <span
        className={clsx([
          'block py-2',
          disabled && 'opacity-50',
          beforeIcon && !afterIcon && 'pl-14PX pr-16PX',
          afterIcon && !beforeIcon && 'pl-16PX pr-14PX',
          !beforeIcon && !afterIcon && 'px-10PX',
          beforeIcon && afterIcon && 'px-16PX',
        ])}
      >
        {beforeIcon || afterIcon ? (
          <span
            className={clsx([
              'mx-auto grid w-fit place-items-center gap-2',
              afterIcon && beforeIcon && 'grid-cols-[1rem_auto_1rem]',
              afterIcon && !beforeIcon && 'grid-cols-[auto_1rem]',
              !afterIcon && beforeIcon && 'grid-cols-[1rem_auto]',
            ])}
          >
            {beforeIcon && (
              <span className="relative size-4">
                <SvgIcon alt="" name={beforeIcon} />
              </span>
            )}
            <span>{children}</span>
            {afterIcon && (
              <span className="relative size-4">
                <SvgIcon alt="" name={afterIcon} />
              </span>
            )}
          </span>
        ) : (
          children
        )}
      </span>
    </button>
  );
};

export const RunButton = forwardRef(RunButtonComponent);
