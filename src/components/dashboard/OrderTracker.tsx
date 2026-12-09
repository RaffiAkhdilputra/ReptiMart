import type { Order } from '../../types'
import { orderProgress, orderStatusLabels } from '../../lib/constants'
import { formatDateTime, cn } from '../../lib/format'
import { Check, XCircle } from 'lucide-react'

export function OrderTracker({ order }: { order: Order }) {
  if (order.status === 'cancelled') {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4">
        <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
        <div>
          <p className="text-sm font-semibold text-red-800">Pesanan dibatalkan</p>
          <p className="mt-0.5 text-xs leading-relaxed text-red-700/80">
            {order.timeline.find((event) => event.status === 'cancelled')?.note ??
              'Pesanan ini tidak lagi diproses.'}
          </p>
        </div>
      </div>
    )
  }

  const currentIndex = Math.max(0, orderProgress.indexOf(order.status))

  return (
    <div>
      <div className="flex items-start">
        {orderProgress.map((step, index) => {
          const isComplete = index < currentIndex
          const isCurrent = index === currentIndex
          const isLast = index === orderProgress.length - 1
          return (
            <div key={step} className={cn('relative flex flex-1 flex-col items-center', !isLast && 'pr-1')}>
              <div className="flex w-full items-center">
                <div className="flex flex-1 justify-center">
                  <span
                    className={cn(
                      'relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-[11px] font-bold transition',
                      isComplete
                        ? 'border-forest bg-forest text-cream'
                        : isCurrent
                          ? 'border-forest bg-white text-forest shadow-[0_0_0_4px_rgba(143,175,135,0.2)]'
                          : 'border-line bg-white text-muted/60',
                    )}
                  >
                    {isComplete ? <Check className="h-3.5 w-3.5" /> : index + 1}
                  </span>
                </div>
                {!isLast && (
                  <span
                    className={cn(
                      'h-[2px] flex-1',
                      index < currentIndex ? 'bg-forest' : 'bg-line',
                      isCurrent && 'bg-line',
                    )}
                  />
                )}
              </div>
              <p
                className={cn(
                  'mt-2 max-w-[74px] text-center text-[10.5px] font-medium leading-tight sm:max-w-none sm:text-[11.5px]',
                  isCurrent ? 'font-semibold text-forest' : 'text-muted',
                )}
              >
                {orderStatusLabels[step]}
              </p>
              {isCurrent && (
                <p className="mt-1 hidden text-[10px] text-muted sm:block">
                  {formatDateTime(order.updatedAt)}
                </p>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function OrderTimeline({ order }: { order: Order }) {
  return (
    <ol className="relative ml-1.5 space-y-4 border-l border-line pl-5">
      {[...order.timeline].reverse().map((event, index) => (
        <li key={`${event.status}-${event.at}-${index}`} className="relative">
          <span
            className={cn(
              'absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white',
              index === 0 ? 'bg-forest' : 'bg-sage',
            )}
          />
          <p className="text-xs font-semibold text-ink">{orderStatusLabels[event.status]}</p>
          <p className="mt-0.5 text-[11px] text-muted">{formatDateTime(event.at)}</p>
          {event.note && <p className="mt-1 text-xs leading-relaxed text-muted">{event.note}</p>}
        </li>
      ))}
    </ol>
  )
}
