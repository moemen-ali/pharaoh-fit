'use client'
import Link from 'next/link'
import { useEffect } from 'react'

type NavLink = { href: string; label: string }

export default function MobileMenu({
  open,
  onClose,
  links,
  locale,
}: {
  open: boolean
  onClose: () => void
  links: NavLink[]
  locale: string
}) {
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (!open) return null

  return (
    <aside
      className="fixed inset-0 z-50 bg-bg/95 backdrop-blur-sm flex flex-col"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex justify-end p-4">
        <button onClick={onClose} className="text-text-muted hover:text-text-primary p-2" aria-label="Close menu">
          ✕
        </button>
      </div>
      <nav className="flex flex-col items-center gap-6 pt-8">
        {links.map(l => (
          <Link
            key={l.href}
            href={l.href}
            onClick={onClose}
            className="text-[13px] tracking-[0.2em] uppercase text-text-secondary hover:text-text-primary transition-colors"
          >
            {l.label}
          </Link>
        ))}
        <Link
          href={`/${locale}/order`}
          onClick={onClose}
          className="mt-4 bg-gold text-text-inverse px-8 py-3 text-[11px] tracking-[0.15em] uppercase font-semibold rounded-sm"
        >
          Order Now
        </Link>
      </nav>
    </aside>
  )
}
