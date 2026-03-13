'use client'
import { useEffect } from 'react'
import { cn } from '@/lib/utils'

export function Toast({
  message,
  type,
  onClose,
}: {
  message: string
  type: 'success' | 'error'
  onClose: () => void
}) {
  useEffect(() => {
    const t = setTimeout(onClose, 4000)
    return () => clearTimeout(t)
  }, [onClose])

  return (
    <div
      role="alert"
      aria-live="polite"
      className={cn(
        'fixed bottom-6 start-6 z-50 flex items-center gap-3 bg-surface-3 border rounded-md px-4 py-3 shadow-lg max-w-sm',
        type === 'success'
          ? 'border-s-4 border-s-gold border-border'
          : 'border-s-4 border-s-error border-border'
      )}
    >
      <span className={type === 'success' ? 'text-gold' : 'text-error'}>
        {type === 'success' ? '✓' : '✕'}
      </span>
      <span className="text-sm text-text-primary">{message}</span>
    </div>
  )
}
