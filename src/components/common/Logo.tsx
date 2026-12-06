import { Link } from 'react-router-dom'
import { cn } from '../../lib/format'

interface LogoProps {
  className?: string
  compact?: boolean
  light?: boolean
  to?: string
}

export function GeckoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="12" fill="#244B35" />
      <g fill="#E8DCC5">
        <ellipse cx="20" cy="23" rx="5.2" ry="6.4" />
        <ellipse cx="13.4" cy="16.1" rx="2.1" ry="3.2" transform="rotate(-33 13.4 16.1)" />
        <ellipse cx="17.2" cy="12.6" rx="2.1" ry="3.4" transform="rotate(-12 17.2 12.6)" />
        <ellipse cx="22.2" cy="12.1" rx="2.1" ry="3.4" transform="rotate(8 22.2 12.1)" />
        <ellipse cx="26.8" cy="14.8" rx="2.1" ry="3.2" transform="rotate(30 26.8 14.8)" />
        <ellipse cx="31.3" cy="23.4" rx="1.7" ry="2.8" transform="rotate(65 31.3 23.4)" />
        <ellipse cx="8.7" cy="23.4" rx="1.7" ry="2.8" transform="rotate(-65 8.7 23.4)" />
      </g>
      <circle cx="18.3" cy="21.1" r="0.75" fill="#244B35" />
      <circle cx="21.9" cy="21.1" r="0.75" fill="#244B35" />
    </svg>
  )
}

export function Logo({ className, compact = false, light = false, to = '/' }: LogoProps) {
  return (
    <Link to={to} className={cn('group flex items-center gap-2.5', className)} aria-label="ReptiMart, ke beranda">
      <GeckoMark className="h-9 w-9 shrink-0 transition-transform duration-300 group-hover:-rotate-6" />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'font-display text-[21px] font-bold tracking-[-0.035em]',
              light ? 'text-cream' : 'text-forest-deep',
            )}
          >
            Repti<span className={light ? 'text-sage' : 'text-moss'}>Mart</span>
          </span>
          <span
            className={cn(
              'mt-1 text-[9.5px] font-medium tracking-[0.14em]',
              light ? 'text-cream/50' : 'text-muted/80',
            )}
          >
            REPTILE MARKETPLACE
          </span>
        </span>
      )}
    </Link>
  )
}
