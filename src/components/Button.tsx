import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost';
type Size = 'md' | 'lg';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all ' +
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-coral ' +
  'focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy ' +
  'disabled:opacity-40 disabled:cursor-not-allowed';

const variants: Record<Variant, string> = {
  primary:
    'bg-gradient-to-r from-brand-coral via-brand-coral to-orange-400 text-white shadow-[0_8px_30px_-8px_rgba(255,107,44,0.7)] hover:brightness-110 active:scale-[0.98]',
  secondary:
    'bg-white/10 text-white border border-white/20 hover:bg-white/15 backdrop-blur',
  ghost: 'text-slate-200 hover:text-white hover:bg-white/5',
};

const sizes: Record<Size, string> = {
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-7 py-3.5 text-base',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  ...rest
}: Props) {
  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...rest}
    />
  );
}
