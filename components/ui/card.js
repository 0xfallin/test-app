import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils.js';

export const cardVariants = cva(
  'w-full grid gap-[16px] rounded-[16px] border border-line p-[24px] text-left',
  {
    variants: {
      variant: {
        default: 'bg-surface text-ink shadow-card',
        glass:
          'bg-[rgba(var(--s0-rgb),.72)] text-fg shadow-card backdrop-blur-[14px]',
        auth:
          'bg-white text-ink [box-shadow:0_1px_2px_rgba(43,33,24,.04),0_10px_30px_-16px_rgba(43,33,24,.14)] dark:bg-transparent dark:bg-[image:linear-gradient(180deg,rgba(var(--s2-rgb),.82),rgba(var(--s0-rgb),.82))] dark:[box-shadow:0_28px_60px_-30px_rgba(0,0,0,.45),0_1px_0_rgba(var(--s0-rgb),.95)_inset] dark:backdrop-blur-[16px]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export function Card({ as: Comp = 'div', variant, className, ...props }) {
  return (
    <Comp
      data-slot="card"
      className={cn(cardVariants({ variant }), className)}
      {...props}
    />
  );
}
