'use client'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useState } from 'react'
import LangToggle from '@/components/navigation/LangToggle'
import MobileMenu from './MobileMenu'

export default function Navbar({ locale }: { locale: string }) {
  const t = useTranslations('nav')
  const [open, setOpen] = useState(false)
  const links = [
    { href: `/${locale}/shop`,         label: t('shop') },
    { href: `/${locale}/nutrition`,    label: t('nutrition') },
    { href: `/${locale}/blog`,         label: t('blog') },
    { href: `/${locale}/about`,        label: t('about') },
    { href: `/${locale}/contact`,      label: t('contact') },
  ]

  return (
    <header className="sticky top-0 z-40 bg-surface-1 border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-14">
        <Link href={`/${locale}`} className="font-display text-gold tracking-[0.3em] text-sm font-bold">
          PHARAOH FIT
        </Link>
        <nav className="hidden md:flex items-center gap-6">
          {links.map(l => (
            <Link key={l.href} href={l.href} className="text-[11px] tracking-[0.2em] uppercase text-text-secondary hover:text-text-primary transition-colors">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <LangToggle locale={locale} />
          <Link
            href={`/${locale}/order`}
            className="bg-gold text-text-inverse px-4 py-2 text-[10px] tracking-[0.15em] uppercase font-semibold rounded-sm hidden md:inline-flex items-center hover:bg-gold-light transition-colors"
          >
            {t('order')}
          </Link>
          <button
            onClick={() => setOpen(true)}
            className="md:hidden p-2 text-text-secondary hover:text-text-primary"
            aria-label="Open menu"
          >
            ☰
          </button>
        </div>
      </div>
      <MobileMenu open={open} onClose={() => setOpen(false)} links={links} locale={locale} />
    </header>
  )
}
