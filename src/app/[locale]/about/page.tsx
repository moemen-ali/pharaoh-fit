import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PharaohPattern } from '@/components/ui/PharaohPattern'
import { Button } from '@/components/ui/Button'
import type { Locale } from '@/types'

interface Props {
  params: Promise<{ locale: string }>
}

const supported: Locale[] = ['en', 'ar']

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  return {
    title: locale === 'ar' ? 'من نحن | فرعون فيت' : 'About | Pharaoh Fit',
  }
}

export default async function AboutPage({ params }: Props) {
  const { locale: rawLocale } = await params
  if (!supported.includes(rawLocale as Locale)) notFound()
  const locale = rawLocale as Locale

  const copy = {
    en: {
      eyebrow:  'Our Story',
      title:    'Born from Pharaonic Heritage',
      body: [
        'Pharaoh Fit was founded with a simple belief: that Egypt\'s ancient strength deserves a modern expression. We combine the discipline of our ancestors with cutting-edge sports nutrition science.',
        'Every product is crafted to honour the warriors of the Nile — high protein, clean ingredients, zero compromise. Whether you\'re building muscle or shaping your body, Pharaoh Fit is your ally.',
        'We\'re proudly Egyptian-made, designed for athletes who refuse to settle for less.',
      ],
      cta:      'Explore Our Products',
      values: [
        { icon: '𓂀', title: 'Heritage', body: 'Inspired by millennia of Egyptian excellence.' },
        { icon: '𓆑', title: 'Purity',   body: 'No fillers. No compromise. Just results.' },
        { icon: '𓅃', title: 'Strength', body: 'Built for athletes who demand the best.' },
      ],
    },
    ar: {
      eyebrow:  'قصتنا',
      title:    'وُلد من التراث الفرعوني',
      body: [
        'تأسست فرعون فيت بمعتقد بسيط: قوة مصر القديمة تستحق تعبيراً عصرياً. نجمع انضباط أجدادنا مع أحدث علوم التغذية الرياضية.',
        'كل منتج مُصنَّع ليكرّم محاربي النيل — بروتين عالٍ، مكونات نقية، لا تنازل. سواء كنت تبني العضلات أو تشكّل جسدك، فرعون فيت حليفك.',
        'نفتخر بأننا مصريو الصنع، مصممون للرياضيين الذين يرفضون الاكتفاء بأقل من الأفضل.',
      ],
      cta:      'استعرض منتجاتنا',
      values: [
        { icon: '𓂀', title: 'التراث',  body: 'مستوحى من آلاف السنين من التميز المصري.' },
        { icon: '𓆑', title: 'النقاء',  body: 'لا حشو. لا تنازل. فقط نتائج.' },
        { icon: '𓅃', title: 'القوة',   body: 'مبني للرياضيين الذين يطالبون بالأفضل.' },
      ],
    },
  }[locale]

  return (
    <main className="min-h-screen pt-24 pb-16">
      {/* Hero */}
      <section className="px-4 md:px-6 max-w-screen-lg mx-auto py-16 text-center">
        <p className="text-[10px] tracking-[0.4em] uppercase text-gold font-body mb-4">{copy.eyebrow}</p>
        <h1 className="font-display text-text-primary leading-tight mb-8"
            style={{ fontSize: 'clamp(32px, 6vw, 72px)' }}>
          {copy.title}
        </h1>
        <PharaohPattern className="my-8" />
        <div className="flex flex-col gap-4 text-text-secondary text-[16px] leading-relaxed max-w-2xl mx-auto text-start">
          {copy.body.map((para, i) => <p key={i}>{para}</p>)}
        </div>
        <Link href={`/${locale}/shop`} className="inline-block mt-10">
          <Button size="lg">{copy.cta}</Button>
        </Link>
      </section>

      {/* Values */}
      <section className="bg-surface-1 py-16 px-4 md:px-6">
        <div className="max-w-screen-lg mx-auto grid grid-cols-1 sm:grid-cols-3 gap-8">
          {copy.values.map(({ icon, title, body }) => (
            <div key={title} className="text-center p-6">
              <div className="text-4xl mb-4 text-gold">{icon}</div>
              <h3 className="font-display text-text-primary text-[20px] mb-2">{title}</h3>
              <p className="text-text-secondary text-[14px] leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
