import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils.js';

export const alertVariants = cva(
  'flex items-start gap-[10px] p-[12px_14px] rounded-[15px] border border-transparent text-[12.5px] font-[550] leading-[1.5] animate-[ap-fade-in_.25s_ease_both] motion-reduce:animate-none [&_svg]:flex-none [&_svg]:mt-px',
  {
    variants: {
      variant: {
        info: 'bg-[color-mix(in_srgb,var(--info)_12%,transparent)] text-[color-mix(in_srgb,var(--info)_78%,var(--text-primary))] border-[color-mix(in_srgb,var(--info)_22%,transparent)] dark:text-info',
        warn: 'bg-[color-mix(in_srgb,var(--warning)_16%,transparent)] text-[color-mix(in_srgb,var(--warning)_72%,var(--text-primary))] border-[color-mix(in_srgb,var(--warning)_28%,transparent)] dark:text-warning',
        bad: 'bg-[color-mix(in_srgb,var(--error)_12%,transparent)] text-[color-mix(in_srgb,var(--error)_82%,var(--text-primary))] border-[color-mix(in_srgb,var(--error)_24%,transparent)] dark:text-error',
        ok: 'bg-[color-mix(in_srgb,var(--success)_12%,transparent)] text-[color-mix(in_srgb,var(--success)_76%,var(--text-primary))] border-[color-mix(in_srgb,var(--success)_24%,transparent)] dark:text-success',
      },
    },
    defaultVariants: {
      variant: 'info',
    },
  }
);

export function Alert({ as: Comp = 'div', variant, className, ...props }) {
  return (
    <Comp
      data-slot="alert"
      role="status"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  );
}
