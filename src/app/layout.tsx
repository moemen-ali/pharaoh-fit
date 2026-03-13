import type { Metadata } from 'next'
import { Playfair_Display, Inter, JetBrains_Mono } from 'next/font/google'
import { organizationJsonLd } from '@/lib/jsonld'
import './globals.css'

export const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-display', display: 'swap' })
export const inter    = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap' })
export const mono     = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' })

export const metadata: Metadata = {
  title: 'Pharaoh Fit',
  description: 'High Protein Egyptian Snacks — 20g+ protein, under 150 calories',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const ld = organizationJsonLd()
  return (
    <html suppressHydrationWarning>
      <body suppressHydrationWarning className={`${playfair.variable} ${inter.variable} ${mono.variable} bg-bg text-text-primary font-body antialiased`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
        />
        {children}
      </body>
    </html>
  )
}
