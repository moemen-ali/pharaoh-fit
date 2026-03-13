'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { urlFor } from '@/sanity/client'
import type { SanityImage } from '@/types'

interface ProductGalleryProps {
  images: SanityImage[]
  productName: string
  className?: string
}

export function ProductGallery({ images, productName, className }: ProductGalleryProps) {
  const [active, setActive] = useState(0)

  if (!images.length) {
    return (
      <div className={cn('aspect-square bg-surface-2 rounded-sm flex items-center justify-center text-text-muted text-6xl', className)}>
        𓆑
      </div>
    )
  }

  const activeUrl = urlFor(images[active]).width(900).height(900).url()

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {/* Main image */}
      <div className="relative aspect-square bg-surface-2 rounded-sm overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={activeUrl}
          alt={images[active]?.alt ?? productName}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((img, i) => {
            const thumbUrl = urlFor(img).width(120).height(120).url()
            return (
              <button
                key={i}
                onClick={() => setActive(i)}
                className={cn(
                  'shrink-0 w-16 h-16 rounded-sm overflow-hidden border-2 transition-all duration-200',
                  i === active
                    ? 'border-gold'
                    : 'border-border hover:border-gold/40',
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={thumbUrl}
                  alt={img.alt ?? `${productName} ${i + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
