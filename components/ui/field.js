'use client';

import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils.js';

export const fieldVariants = cva('', {
  variants: {
    variant: {
      app: 'flex flex-col gap-[6px] min-w-0',
      auth: 'block relative mb-[10px] bg-white [border:1px_solid_var(--border)] rounded-[15px] p-[7px_13px_6px] [transition:border-color_.15s,box-shadow_.15s] dark:bg-[#241D17] dark:[border-color:#3A2E25] focus-within:border-primary focus-within:[box-shadow:0_0_0_4px_rgba(217,119,87,.16)] dark:focus-within:border-primary data-[state=ok]:border-success data-[state=bad]:border-error [@media(max-width:519.98px)_and_(max-height:700px)]:mb-[8px] [@media(max-width:519.98px)_and_(max-height:700px)]:p-[5px_12px_4px]',
    },
  },
  defaultVariants: {
    variant: 'auth',
  },
});

const authLabel = 'block text-[10.5px] font-extrabold tracking-[.09em] uppercase text-muted';

export function Field({
  variant = 'auth',
  className,
  label,
  htmlFor,
  prefix,
  right,
  state,
  error,
  hint,
  children,
  ...props
}) {
  if (variant === 'app') {
    return (
      <div
        data-slot="field"
        data-state={state || undefined}
        className={cn(fieldVariants({ variant }), className)}
        {...props}
      >
        {label ? (
          <label htmlFor={htmlFor} className="flex items-center justify-between gap-[8px] text-[12px] font-bold text-muted tracking-[.01em]">
            {label}
          </label>
        ) : null}
        {children}
        {error ? <span className="text-[11.5px] leading-[1.45] font-semibold text-error">{error}</span> : hint ? <span className="text-[11.5px] leading-[1.45] text-muted">{hint}</span> : null}
      </div>
    );
  }

  const control = prefix ? (
    <span className="flex items-center gap-[10px]">
      {prefix}
      {children}
      {right}
    </span>
  ) : (
    <>
      {children}
      {right}
    </>
  );

  return (
    <label
      htmlFor={htmlFor}
      data-slot="field"
      data-state={state || undefined}
      className={cn(fieldVariants({ variant }), className)}
      {...props}
    >
      {label ? <small className={authLabel}>{label}</small> : null}
      {control}
      {error ? <span className="block mt-[4px] text-[12px] font-semibold text-error">{error}</span> : hint ? <span className="block mt-[4px] text-[12px] font-semibold text-muted">{hint}</span> : null}
    </label>
  );
}

export default Field;
