export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  className,
}: {
  eyebrow?: string
  title: string
  subtitle?: string
  className?: string
}) {
  return (
    <div className={`mb-10 ${className ?? ''}`}>
      {eyebrow && (
        <p className="text-[10px] tracking-[0.3em] uppercase text-gold font-semibold mb-3">
          {eyebrow}
        </p>
      )}
      <h2 className="font-display font-semibold text-text-primary mb-2" style={{ fontSize: 'clamp(22px, 3vw, 32px)' }}>
        {title}
      </h2>
      {subtitle && (
        <p className="text-text-secondary text-lg">{subtitle}</p>
      )}
      <div className="h-px bg-gold/30 mt-6" />
    </div>
  )
}
