import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { cn } from '../../lib/format'

interface SectionHeadingProps {
  title: string
  description?: string
  action?: ReactNode
  className?: string
  align?: 'left' | 'center'
}

export function SectionHeading({
  title,
  description,
  action,
  className,
  align = 'left',
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between',
        align === 'center' && 'sm:flex-col sm:items-center sm:text-center',
        className,
      )}
    >
      <div className={cn('max-w-2xl', align === 'center' && 'mx-auto')}>
        <h2 className="font-display text-[28px] font-semibold leading-[1.1] tracking-tight text-ink sm:text-[36px]">
          {title}
        </h2>
        {description && (
          <p className="mt-2.5 text-sm leading-relaxed text-muted sm:text-[15px]">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

interface BreadcrumbsProps {
  items: { label: string; to?: string }[]
  className?: string
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className={cn('flex flex-wrap items-center gap-1.5 text-xs text-muted', className)}>
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`} className="inline-flex items-center gap-1.5">
          {index > 0 && <ChevronRight className="h-3 w-3 text-line" />}
          {item.to ? (
            <Link to={item.to} className="transition hover:text-forest">
              {item.label}
            </Link>
          ) : (
            <span className="text-ink/70">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  )
}
