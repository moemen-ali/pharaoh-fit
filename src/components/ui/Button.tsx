import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

type Variant = 'primary' | 'secondary' | 'ghost'
type Size    = 'sm' | 'md' | 'lg'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
}

const variants: Record<Variant, string> = {
  primary:   'bg-gold text-[#0C0C0E] hover:bg-gold-light shadow-[0_0_20px_rgba(201,168,76,0.3)] hover:shadow-[0_0_30px_rgba(201,168,76,0.5)]',
  secondary: 'bg-transparent text-gold border border-gold hover:bg-gold/10',
  ghost:     'bg-transparent text-text-secondary hover:text-text-primary hover:bg-white/5',
}
const sizes: Record<Size, string> = {
  sm: 'px-4 py-2 text-[10px]',
  md: 'px-6 py-3 text-[12px]',
  lg: 'px-8 py-4 text-[13px]',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading, disabled, className, children, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-body font-semibold tracking-[0.15em] uppercase rounded-sm transition-all duration-300 active:scale-[0.97] disabled:opacity-40 disabled:pointer-events-none',
        variants[variant], sizes[size], className
      )}
      {...props}
    >
      {loading ? <span className="animate-spin inline-block">⟳</span> : children}
    </button>
  )
)
Button.displayName = 'Button'
