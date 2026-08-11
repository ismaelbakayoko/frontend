import { InputHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      ref={ref}
      className={cn(
        'flex h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900',
        'placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600',
        'disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-50',
        'aria-[invalid=true]:border-danger-600 aria-[invalid=true]:focus-visible:ring-danger-600',
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = 'Input';
