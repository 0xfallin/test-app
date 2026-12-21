import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils.js';

export const iconButtonVariants = cva(
  'group flex-none place-items-center focus-visible:[outline:2px_solid_var(--accent)] focus-visible:[outline-offset:2px]',
  {
    variants: {
      variant: {
        tool: 'inline-grid size-[36px] rounded-[50%] border border-line bg-[rgba(var(--s0-rgb),.7)] text-ink cursor-pointer [transition:background_.15s,border-color_.15s,transform_.15s] hover:border-[rgba(var(--acc-rgb),.5)] active:[transform:scale(.92)]',
        bare: 'inline-grid cursor-pointer bg-transparent text-ink',
        soft: 'inline-grid cursor-pointer rounded-[12px] border border-line bg-surface text-ink [transition:background_.15s,border-color_.15s,transform_.15s] hover:border-[rgba(var(--acc-rgb),.5)] active:[transform:scale(.92)]',
      },
    },
    defaultVariants: {
      variant: 'tool',
    },
  }
);

export function IconButton({ variant, className, pressed, type = 'button', ...props }) {
  return (
    <button
      type={type}
      data-slot="icon-button"
      aria-pressed={pressed}
      className={cn(iconButtonVariants({ variant }), className)}
      {...props}
    />
  );
}
