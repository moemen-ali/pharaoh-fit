import { notFound } from 'next/navigation'
import { getAllGymPartners, getAllPopUpEvents } from '@/sanity/queries'
import { urlFor } from '@/sanity/client'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { PharaohPattern } from '@/components/ui/PharaohPattern'
import type { Locale } from '@/types'

interface Props {
  params: Promise<{ locale: string }>
}

const supported: Locale[] = ['en', 'ar']

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  return {
    title: locale === 'ar' ? 'أين نتواجد | فرعون فيت' : 'Where to Find Us | Pharaoh Fit',
  }
}

export default async function WhereToFindPage({ params }: Props) {
  const { locale: rawLocale } = await params
  if (!supported.includes(rawLocale as Locale)) notFound()
  const locale = rawLocale as Locale

  const [partners, events] = await Promise.all([
    getAllGymPartners(locale) as Promise<any[]>,
    getAllPopUpEvents(locale) as Promise<any[]>,
  ])

  // Group partners by city
  const byCity = partners.reduce<Record<string, any[]>>((acc, p) => {
    const key = p.city ?? 'Other'
    acc[key] = [...(acc[key] ?? []), p]
    return acc
  }, {})

  return (
    <main className="min-h-screen pt-24 pb-16 px-4 md:px-6 max-w-screen-xl mx-auto">
      <SectionHeader
        eyebrow={locale === 'ar' ? 'توزيع' : 'Distribution'}
        title={locale === 'ar' ? 'أين تجدنا' : 'Where to Find Us'}
        subtitle={
          locale === 'ar'
            ? 'منتجاتنا في أفضل الصالات وأبرز الفعاليات'
            : 'Our products at the best gyms and top events'
        }
        className="mb-12"
      />

      {/* Gym Partners */}
      <section className="mb-16">
        <h2 className="text-[11px] tracking-[0.3em] uppercase text-gold/60 mb-8">
          {locale === 'ar' ? 'الصالات الشريكة' : 'Gym Partners'}
        </h2>

        {Object.keys(byCity).length === 0 ? (
          <p className="text-text-muted">{locale === 'ar' ? 'قريباً...' : 'Coming soon...'}</p>
        ) : (
          Object.entries(byCity).map(([city, gyms]) => (
            <div key={city} className="mb-10">
              <h3 className="font-display text-text-primary text-[18px] mb-4 flex items-center gap-3">
                <span>{city}</span>
                <span className="flex-1 h-px bg-border" />
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {gyms.map((gym: any) => {
                  const logoUrl = gym.logo ? urlFor(gym.logo).width(80).height(80).url() : null
                  return (
                    <div key={gym._id} className="flex items-start gap-4 p-4 bg-surface-1 border border-border rounded-sm">
                      {logoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={logoUrl} alt={gym.name} className="w-12 h-12 object-contain rounded-sm shrink-0" />
                      ) : (
                        <div className="w-12 h-12 bg-surface-2 rounded-sm shrink-0 flex items-center justify-center text-text-muted text-xl">
                          𓆑
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-body font-semibold text-text-primary text-[14px]">{gym.name}</p>
                        {gym.address && (
                          <p className="text-text-muted text-[12px] mt-1 line-clamp-2">{gym.address}</p>
                        )}
                        {gym.mapUrl && (
                          <a
                            href={gym.mapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] text-gold/60 hover:text-gold transition-colors mt-1 inline-block"
                          >
                            {locale === 'ar' ? 'عرض الخريطة ↗' : 'View on map ↗'}
                          </a>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))
        )}
      </section>

      <PharaohPattern className="my-8" />

      {/* Pop-up Events */}
      <section>
        <h2 className="text-[11px] tracking-[0.3em] uppercase text-gold/60 mb-8">
          {locale === 'ar' ? 'الفعاليات القادمة' : 'Upcoming Pop-Ups'}
        </h2>

        {events.length === 0 ? (
          <p className="text-text-muted">{locale === 'ar' ? 'لا توجد فعاليات قادمة حالياً' : 'No upcoming events at the moment.'}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {events.map((event: any) => (
              <div key={event._id} className="p-5 bg-surface-1 border border-border rounded-sm hover:border-gold/30 transition-colors">
                <p className="text-gold font-mono text-[13px] mb-2">
                  {new Date(event.date).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-GB', {
                    weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
                  })}
                  {event.endDate && (
                    <span className="text-text-muted"> – {new Date(event.endDate).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-GB', { month: 'short', day: 'numeric' })}</span>
                  )}
                </p>
                <h3 className="font-display text-text-primary text-[18px]">{event.title}</h3>
                {event.location && (
                  <p className="text-text-secondary text-[13px] mt-1">{event.location}</p>
                )}
                <p className="text-text-muted text-[11px] tracking-wide uppercase mt-2">{event.city}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
