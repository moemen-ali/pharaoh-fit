import Link from 'next/link'

const navLinks = [
  { href: '/shop', label: 'Shop' },
  { href: '/nutrition', label: 'Nutrition' },
  { href: '/blog', label: 'Blog' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
]

export default function Footer({ locale }: { locale: string }) {
  return (
    <footer className="bg-surface-1 border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-2">
            <Link href={`/${locale}`} className="font-display text-gold tracking-[0.3em] text-sm font-bold block mb-3">
              PHARAOH FIT
            </Link>
            <p className="text-text-muted text-sm leading-relaxed max-w-xs">
              High-protein Egyptian snacks. 20g+ protein, under 150 calories. Nile-sourced ingredients.
            </p>
          </div>
          <div>
            <p className="text-[10px] tracking-[0.2em] uppercase text-text-muted mb-3">Navigate</p>
            <ul className="space-y-2">
              {navLinks.map(l => (
                <li key={l.href}>
                  <Link href={`/${locale}${l.href}`} className="text-text-secondary text-sm hover:text-text-primary transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[10px] tracking-[0.2em] uppercase text-text-muted mb-3">Order</p>
            <Link href={`/${locale}/order`} className="text-gold text-sm hover:text-gold-light transition-colors">
              Order Now →
            </Link>
          </div>
        </div>
        <div className="border-t border-border pt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-text-muted text-xs">© {new Date().getFullYear()} Pharaoh Fit. All rights reserved.</p>
          <p className="text-text-muted text-xs">Cairo · Alexandria · Egypt</p>
        </div>
      </div>
    </footer>
  )
}
