import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils.js';

const sheen =
  "after:content-[''] after:absolute after:top-0 after:left-[-60%] after:h-full after:w-[40%] after:bg-[linear-gradient(100deg,transparent,rgba(255,255,255,.45),transparent)] after:[transform:skewX(-20deg)] after:animate-[lgsheen_3.4s_ease-in-out_infinite] motion-reduce:after:animate-none";

export const buttonVariants = cva(
  'relative w-full overflow-hidden [font-family:inherit] no-underline select-none [-webkit-user-select:none] [touch-action:manipulation] [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] focus-visible:[outline:2px_solid_var(--accent)] focus-visible:[outline-offset:2px]',
  {
    variants: {
      variant: {
        auth: `inline-block rounded-[16px] [border:0] p-[15px] text-[17px] font-extrabold text-white cursor-pointer [background:linear-gradient(100deg,var(--primary),var(--accent))] [box-shadow:0_16px_30px_-10px_rgba(107,79,59,.5)] [transition:transform_.15s,filter_.15s] active:[transform:scale(.98)] disabled:cursor-not-allowed disabled:[filter:saturate(.6)] disabled:opacity-80 aria-disabled:cursor-not-allowed aria-disabled:[filter:saturate(.6)] aria-disabled:opacity-80 ${sheen}`,
        gold: `flex items-center justify-center gap-[8px] rounded-[18px] [border:0] p-[17px] text-[17px] font-extrabold text-[#3B2200] cursor-pointer [background:linear-gradient(110deg,#E6A23C,#F0BE62)] [box-shadow:0_14px_28px_-12px_rgba(230,162,60,.7)] [transition:transform_.15s,filter_.15s] active:[transform:scale(.98)] disabled:cursor-not-allowed disabled:[filter:saturate(.6)] disabled:opacity-80 aria-disabled:cursor-not-allowed aria-disabled:[filter:saturate(.6)] aria-disabled:opacity-80 [&>svg]:flex-none ${sheen}`,
        primary:
          'inline-flex items-center justify-center gap-[7px] h-[42px] rounded-[999px] border border-transparent p-[0_18px] text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap bg-[image:var(--ap-grad)] text-[var(--primary-foreground)] [box-shadow:0_12px_24px_-12px_rgba(107,79,59,.55),inset_0_1px_0_rgba(255,255,255,.3)] [transition:transform_.15s,box-shadow_.15s,background_.15s,opacity_.15s,border-color_.15s] hover:[transform:translateY(-1px)] hover:[box-shadow:0_16px_28px_-12px_rgba(107,79,59,.65),inset_0_1px_0_rgba(255,255,255,.4)] active:[transform:translateY(0)] disabled:opacity-[.52] disabled:cursor-not-allowed aria-disabled:opacity-[.52] aria-disabled:cursor-not-allowed',
        soft:
          'inline-flex items-center justify-center gap-[7px] h-[42px] rounded-[999px] border border-transparent p-[0_18px] text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap bg-secondary text-accent [transition:transform_.15s,box-shadow_.15s,background_.15s,opacity_.15s,border-color_.15s] hover:[transform:translateY(-1px)] active:[transform:translateY(0)] disabled:opacity-[.52] disabled:cursor-not-allowed aria-disabled:opacity-[.52] aria-disabled:cursor-not-allowed',
        ghost:
          'inline-flex items-center justify-center gap-[7px] h-[42px] rounded-[999px] border border-[var(--ap-border)] p-[0_18px] text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap bg-transparent text-[var(--ap-ink)] [transition:transform_.15s,box-shadow_.15s,background_.15s,opacity_.15s,border-color_.15s] hover:[transform:translateY(-1px)] hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)] active:[transform:translateY(0)] disabled:opacity-[.52] disabled:cursor-not-allowed aria-disabled:opacity-[.52] aria-disabled:cursor-not-allowed',
        danger:
          'inline-flex items-center justify-center gap-[7px] h-[42px] rounded-[999px] border border-[color-mix(in_srgb,var(--ap-red)_20%,transparent)] p-[0_18px] text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap bg-[var(--ap-red-soft)] text-[var(--ap-red)] [transition:transform_.15s,box-shadow_.15s,background_.15s,opacity_.15s,border-color_.15s] hover:[transform:translateY(-1px)] active:[transform:translateY(0)] disabled:opacity-[.52] disabled:cursor-not-allowed aria-disabled:opacity-[.52] aria-disabled:cursor-not-allowed',
      },
      size: {
        sm: 'h-[34px] p-[0_13px] text-[12.5px] gap-[5px]',
        md: 'h-[42px] p-[0_18px] text-[13.5px]',
        xl: 'h-[50px] p-[0_24px] text-[15px]',
        block: 'w-full',
      },
    },
    defaultVariants: {
      variant: 'primary',
    },
  }
);

export function Button({ as: Comp = 'button', variant, size, className, type, ...props }) {
  const isNative = Comp === 'button';
  return (
    <Comp
      data-slot="button"
      type={isNative ? (type ?? 'button') : undefined}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
