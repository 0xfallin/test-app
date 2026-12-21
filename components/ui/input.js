'use client';

import { forwardRef } from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils.js';

export const inputVariants = cva('', {
  variants: {
    variant: {
      app: 'w-full h-[46px] p-[0_14px] rounded-[13px] border border-solid border-line bg-white text-ink dark:bg-[#2A211B] text-[14px] font-[550] outline-none [transition:border-color_.15s,box-shadow_.15s] placeholder:text-dim placeholder:font-[450] focus:border-primary focus:shadow-[0_0_0_3px_rgba(217,119,87,.18)] focus:outline-none',
      auth: 'w-full [border:0] [outline:0] [box-shadow:none] [background:transparent] [border-radius:0] focus:[border:0]! focus:[box-shadow:none]! focus:[outline:0]! focus:[background:transparent]! focus:[border-radius:0]! focus-visible:[outline:0]! focus-visible:[outline-offset:2px] [font-family:inherit] [line-height:inherit] text-[17px] font-semibold [color:inherit] p-[3px_0_1px] placeholder:text-muted placeholder:font-medium',
    },
  },
  defaultVariants: {
    variant: 'app',
  },
});

export const Input = forwardRef(function Input(
  { variant, hasRight = false, className, ...props },
  ref
) {
  return (
    <input
      ref={ref}
      data-slot="input"
      className={cn(inputVariants({ variant }), hasRight && 'pr-[36px]', className)}
      {...props}
    />
  );
});

export default Input;
