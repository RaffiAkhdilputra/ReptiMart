import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { cn } from '../../lib/format'

interface StatCardProps {
  label: string
  value: string | number
  icon: LucideIcon
  hint?: string
  trend?: { value: string; direction: 'up' | 'down' }
  accent?: 'default' | 'sand' | 'sage'
  className?: string
  footer?: ReactNode
}

const accents = {
  default: 'bg-sage-pale text-forest',
  sand: 'bg-sand-light text-forest-deep',
  sage: 'bg-forest text-cream',
}

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  trend,
  accent = 'default',
  className,
  footer,
}: StatCardProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl border border-line bg-white p-4 shadow-soft sm:p-5',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[12.5px] font-medium leading-tight text-muted">{label}</p>
        <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl', accents[accent])}>
          <Icon className="h-[17px] w-[17px]" />
        </span>
      </div>
      <p className="mt-2.5 font-display text-[26px] font-semibold leading-none tracking-tight text-ink sm:text-[28px]">
        {value}
      </p>
      {(hint || trend) && (
        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px]">
          {trend && (
            <span
              className={cn(
                'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold',
                trend.direction === 'up' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600',
              )}
            >
              {trend.direction === 'up' ? (
                <ArrowUpRight className="h-3 w-3" />
              ) : (
                <ArrowDownRight className="h-3 w-3" />
              )}
              {trend.value}
            </span>
          )}
          {hint && <span className="text-muted">{hint}</span>}
        </div>
      )}
      {footer}
    </div>
  )
}
