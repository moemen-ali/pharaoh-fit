'use client'
import { usePathname, useRouter } from 'next/navigation'

export default function LangToggle({ locale }: { locale: string }) {
  const pathname = usePathname()
  const router = useRouter()

  const toggle = () => {
    const next = locale === 'en' ? 'ar' : 'en'
    const newPath = pathname.replace(`/${locale}`, `/${next}`)
    document.cookie = `NEXT_LOCALE=${next}; path=/; max-age=31536000`
    router.push(newPath)
  }

  return (
    <button
      onClick={toggle}
      className="font-mono text-[10px] text-text-muted bg-surface-3 border border-border px-2.5 py-1 rounded-full hover:text-text-primary transition-colors"
    >
      {locale === 'en' ? 'EN / AR' : 'AR / EN'}
    </button>
  )
}
