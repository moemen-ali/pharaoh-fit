import { notFound } from 'next/navigation'
import { ContactForm } from '@/components/contact/ContactForm'
import { SectionHeader } from '@/components/ui/SectionHeader'
import type { Locale } from '@/types'

interface Props {
  params: Promise<{ locale: string }>
}

const supported: Locale[] = ['en', 'ar']

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  return {
    title: locale === 'ar' ? 'تواصل معنا | فرعون فيت' : 'Contact | Pharaoh Fit',
  }
}

export default async function ContactPage({ params }: Props) {
  const { locale: rawLocale } = await params
  if (!supported.includes(rawLocale as Locale)) notFound()
  const locale = rawLocale as Locale

  return (
    <main className="min-h-screen pt-24 pb-16 px-4 md:px-6 max-w-screen-lg mx-auto">
      <SectionHeader
        eyebrow={locale === 'ar' ? 'تواصل' : 'Connect'}
        title={locale === 'ar' ? 'تواصل معنا' : 'Get in Touch'}
        subtitle={
          locale === 'ar'
            ? 'سواء كانت شراكة أو استفساراً، نسعد بسماعك'
            : 'Whether it\'s a partnership or a question, we\'re listening'
        }
        className="mb-12"
      />

      <div className="max-w-2xl">
        <ContactForm locale={locale} />
      </div>
    </main>
  )
}
