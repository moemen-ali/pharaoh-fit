'use client'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

export default function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const handler = () => setVisible(window.scrollY > 400)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className={cn(
        'fixed bottom-6 end-6 z-30 w-10 h-10 bg-surface-2 border border-border text-text-secondary rounded-full flex items-center justify-center hover:border-gold hover:text-gold transition-all',
        visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      )}
      aria-label="Back to top"
    >
      ↑
    </button>
  )
}
