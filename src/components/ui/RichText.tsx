import { PortableText } from '@portabletext/react'

export function RichText({ value }: { value: any[] }) {
  return (
    <div className="prose prose-invert max-w-none text-text-secondary leading-relaxed [&_p]:mb-4 [&_h2]:text-text-primary [&_h3]:text-text-primary [&_strong]:text-gold [&_a]:text-gold [&_a:hover]:text-gold-light">
      <PortableText value={value} />
    </div>
  )
}
