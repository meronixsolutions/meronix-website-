import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { ArrowRight } from './Icons'

type Variant = 'primary' | 'secondary' | 'ghost' | 'inverse' | 'glass'
type Size = 'md' | 'lg'

const base =
  'group/btn relative inline-flex items-center justify-center gap-3 overflow-hidden font-medium whitespace-nowrap transition-[color,background-color,border-color,box-shadow] duration-500 ease-out-expo disabled:pointer-events-none disabled:opacity-50 select-none'

/** `primary` is molten ember glass, `glass` is clear liquid glass; both carry a specular highlight that follows the pointer. */
const variants: Record<Variant, string> = {
  primary: 'btn-ember text-accent-fg hover:text-accent-fg',
  secondary: 'border border-line-strong text-fg hover:border-fg',
  ghost: 'text-fg px-0! h-auto! underline-offset-[0.3em] hover:underline decoration-1',
  inverse: 'bg-fg text-canvas hover:bg-accent hover:text-accent-fg',
  glass: 'liquid-glass text-fg',
}

const sizes: Record<Size, string> = {
  md: 'h-12 px-5 text-[0.95rem] rounded-full',
  lg: 'h-14 px-7 text-base rounded-full',
}

function Inner({ children, arrow }: { children: ReactNode; arrow: boolean }) {
  return (
    <>
      <span className="relative" data-magnetic-inner>
        {children}
      </span>
      {arrow && (
        <span className="relative -mr-1 flex h-5 w-5 items-center justify-center overflow-hidden" aria-hidden>
          <ArrowRight className="absolute transition-transform duration-500 ease-out-expo group-hover/btn:translate-x-6" />
          <ArrowRight className="absolute -translate-x-6 transition-transform duration-500 ease-out-expo group-hover/btn:translate-x-0" />
        </span>
      )}
    </>
  )
}

type Common = { variant?: Variant; size?: Size; arrow?: boolean; className?: string; children: ReactNode }

export function ButtonLink({ variant = 'primary', size = 'md', arrow = true, className, children, ...props }: Common & Omit<ComponentProps<typeof Link>, 'className' | 'children'>) {
  return (
    <Link className={cn(base, variants[variant], sizes[size], className)} {...props}>
      <Inner arrow={arrow}>{children}</Inner>
    </Link>
  )
}

export function Button({ variant = 'primary', size = 'md', arrow = false, className, children, type = 'button', ...props }: Common & Omit<ComponentProps<'button'>, 'className' | 'children'>) {
  return (
    <button type={type} className={cn(base, variants[variant], sizes[size], className)} {...props}>
      <Inner arrow={arrow}>{children}</Inner>
    </button>
  )
}

/** Inline text link with an animated underline. */
export function TextLink({ className, children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        'bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-500 ease-out-expo hover:bg-[length:100%_1px] focus-visible:bg-[length:100%_1px]',
        className,
      )}
      {...props}
    >
      {children}
    </Link>
  )
}
