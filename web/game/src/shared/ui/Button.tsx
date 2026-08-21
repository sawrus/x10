import { forwardRef } from 'react'
import type { ButtonHTMLAttributes, PropsWithChildren } from 'react'

import { cn } from '../lib/cn'

type ButtonVariant = 'ghost' | 'primary' | 'secondary'
type ButtonSize = 'md' | 'sm'

export type ButtonProps = PropsWithChildren<
  ButtonHTMLAttributes<HTMLButtonElement> & {
    size?: ButtonSize
    variant?: ButtonVariant
  }
>

const variantClasses: Record<ButtonVariant, string> = {
  ghost: 'border border-amber-100/20 bg-transparent text-stone-200 hover:border-amber-300/50 hover:text-amber-100',
  primary: 'border border-amber-200/60 bg-amber-300 text-stone-950 hover:bg-amber-200',
  secondary: 'border border-amber-100/20 bg-[#1a1b21] text-stone-100 hover:border-amber-300/50 hover:bg-[#26232a]',
}

const sizeClasses: Record<ButtonSize, string> = {
  md: 'px-4 py-2.5 text-sm',
  sm: 'px-3 py-2 text-xs',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { children, className, size = 'md', type = 'button', variant = 'primary', ...props },
  ref,
) {
  return (
    <button
      {...props}
      ref={ref}
      type={type}
      className={cn(
        'inline-flex items-center justify-center rounded-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#090b0f] disabled:cursor-not-allowed disabled:opacity-60',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
    >
      {children}
    </button>
  )
})
