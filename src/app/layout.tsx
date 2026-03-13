import type { Metadata } from 'next'
import { Playfair_Display, Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'

const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-display', display: 'swap' })
const inter    = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap' })
const mono     = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' })

export const metadata: Metadata = {
  title: 'Pharaoh Fit',
  description: 'High Protein Egyptian Snacks — 20g+ protein, under 150 calories',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html suppressHydrationWarning>
      <body className={`${playfair.variable} ${inter.variable} ${mono.variable} bg-bg text-text-primary font-body antialiased`}>
        {children}
      </body>
    </html>
  )
}
