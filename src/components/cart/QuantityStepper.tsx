import { Minus, Plus } from 'lucide-react'
import { cn } from '../../lib/format'

interface QuantityStepperProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  size?: 'sm' | 'md'
  disabled?: boolean
  label?: string
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  size = 'md',
  disabled,
  label = 'Jumlah',
}: QuantityStepperProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full border border-line bg-white',
        size === 'sm' ? 'h-8' : 'h-11',
      )}
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
        className={cn(
          'flex items-center justify-center rounded-full text-muted transition hover:text-forest disabled:opacity-30',
          size === 'sm' ? 'h-8 w-8' : 'h-11 w-11',
        )}
        aria-label="Kurangi jumlah"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span
        className={cn(
          'min-w-[26px] text-center text-sm font-semibold tabular-nums text-ink',
          size === 'sm' && 'text-xs',
        )}
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={disabled || value >= max}
        className={cn(
          'flex items-center justify-center rounded-full text-muted transition hover:text-forest disabled:opacity-30',
          size === 'sm' ? 'h-8 w-8' : 'h-11 w-11',
        )}
        aria-label="Tambah jumlah"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
