import { cn } from '@/lib/utils'
import { PortableText } from '@portabletext/react'

interface PharaohLoreBlockProps {
  content: any[]
  className?: string
}

export function PharaohLoreBlock({ content, className }: PharaohLoreBlockProps) {
  return (
    <div className={cn(
      'relative border border-gold/20 bg-surface-1 rounded-sm px-6 py-8',
      className
    )}>
      {/* Corner ornaments */}
      <span className="absolute top-3 start-3 text-gold/30 text-lg leading-none select-none">𓂀</span>
      <span className="absolute top-3 end-3 text-gold/30 text-lg leading-none select-none">𓂀</span>
      <span className="absolute bottom-3 start-3 text-gold/30 text-lg leading-none select-none">𓆑</span>
      <span className="absolute bottom-3 end-3 text-gold/30 text-lg leading-none select-none">𓆑</span>

      <div className="text-center mb-4">
        <span className="text-[10px] tracking-[0.3em] uppercase text-gold/60 font-body">
          The Pharaoh's Scroll
        </span>
        <div className="mt-1 h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent" />
      </div>

      <div className="font-display italic text-text-secondary leading-relaxed text-[15px] [&_p]:mb-3 [&_strong]:text-gold [&_em]:text-text-primary">
        <PortableText value={content} />
      </div>
    </div>
  )
}
