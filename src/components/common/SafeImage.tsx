import { useEffect, useState } from 'react'
import { fallbackPhoto } from '../../data/photos'
import { cn } from '../../lib/format'

interface SafeImageProps {
  src?: string
  alt: string
  className?: string
  imgClassName?: string
  loading?: 'lazy' | 'eager'
  sizes?: string
}

export function SafeImage({ src, alt, className, imgClassName, loading = 'lazy' }: SafeImageProps) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [src])

  return (
    <span className={cn('block overflow-hidden bg-sage-pale', className)}>
      <img
        src={!src || failed ? fallbackPhoto : src}
        alt={alt}
        loading={loading}
        onError={() => setFailed(true)}
        className={cn('h-full w-full object-cover', imgClassName)}
      />
    </span>
  )
}
