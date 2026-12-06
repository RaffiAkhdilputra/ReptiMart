import { useEffect } from 'react'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import type { Toast } from '../../types'
import { cn } from '../../lib/format'

const tone = {
  success: { wrap: 'border-emerald-200 bg-white', icon: 'bg-emerald-50 text-emerald-600' },
  error: { wrap: 'border-red-200 bg-white', icon: 'bg-red-50 text-red-600' },
  info: { wrap: 'border-line bg-white', icon: 'bg-sage-pale text-forest' },
}

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  useEffect(() => {
    const timeout = window.setTimeout(onDismiss, 4800)
    return () => window.clearTimeout(timeout)
  }, [onDismiss])

  const styles = tone[toast.kind]
  const Icon = toast.kind === 'success' ? CheckCircle2 : toast.kind === 'error' ? AlertCircle : Info

  return (
    <div
      role="status"
      className={cn(
        'pointer-events-auto flex w-full items-start gap-3 rounded-2xl border p-4 shadow-lift animate-toast-in sm:w-[380px]',
        styles.wrap,
      )}
    >
      <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full', styles.icon)}>
        <Icon className="h-4.5 w-4.5" />
      </span>
      <div className="min-w-0 flex-1 pt-0.5">
        <p className="text-sm font-semibold leading-snug text-ink">{toast.title}</p>
        {toast.message && <p className="mt-1 text-xs leading-relaxed text-muted">{toast.message}</p>}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Tutup notifikasi"
        className="-mr-1 -mt-1 rounded-full p-1.5 text-muted transition hover:bg-stone-100 hover:text-ink"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}

export function ToastHost() {
  const toasts = useAppStore((state) => state.toasts)
  const dismissToast = useAppStore((state) => state.dismissToast)

  return (
    <div className="pointer-events-none fixed bottom-4 left-4 right-4 z-[100] flex flex-col items-end gap-2.5 sm:bottom-6 sm:left-auto sm:right-6">
      {toasts.slice(-3).map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={() => dismissToast(toast.id)} />
      ))}
    </div>
  )
}
