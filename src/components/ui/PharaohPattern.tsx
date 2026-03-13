export function PharaohPattern({ className }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className ?? ''}`} aria-hidden="true">
      <div className="flex-1 h-px bg-gradient-to-r from-transparent to-gold/40" />
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="text-gold flex-shrink-0">
        <polygon points="10,2 12,8 18,8 13,12 15,18 10,14 5,18 7,12 2,8 8,8" fill="currentColor" opacity="0.6" />
      </svg>
      <div className="flex-1 h-px bg-gradient-to-l from-transparent to-gold/40" />
    </div>
  )
}
