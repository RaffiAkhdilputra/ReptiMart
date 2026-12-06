import { useState } from 'react'
import { BadgeCheck, XCircle } from 'lucide-react'
import type { Order } from '../../types'
import { useAppStore } from '../../store/useAppStore'
import { Modal } from '../common/Modal'
import { PaymentStatusBadge } from '../common/StatusBadge'
import { SafeImage } from '../common/SafeImage'
import { formatDateTime, formatIDR } from '../../lib/format'
import { paymentMethodLabels } from '../../lib/constants'

interface PaymentReviewModalProps {
  order: Order | null
  onClose: () => void
}

export function PaymentReviewModal({ order, onClose }: PaymentReviewModalProps) {
  const verifyPayment = useAppStore((state) => state.verifyPayment)
  const pushToast = useAppStore((state) => state.pushToast)
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')

  if (!order) return null

  function handleApprove() {
    if (!order) return
    const result = verifyPayment(order.id, true)
    if (!result.ok) {
      pushToast('error', 'Gagal memverifikasi', result.error)
      return
    }
    pushToast('success', 'Pembayaran terverifikasi', `${order.id} sekarang berstatus dibayar.`)
    onClose()
  }

  function handleReject() {
    if (!order) return
    if (reason.trim().length < 10) {
      setError('Tulis alasan penolakan minimal 10 karakter agar pembeli dapat memperbaiki.')
      return
    }
    const result = verifyPayment(order.id, false, reason)
    if (!result.ok) {
      pushToast('error', 'Gagal menolak pembayaran', result.error)
      return
    }
    pushToast('info', 'Pembayaran ditolak', `${order.id} menunggu bukti pembayaran baru.`)
    setReason('')
    setError('')
    setRejecting(false)
    onClose()
  }

  return (
    <Modal
      open={Boolean(order)}
      onClose={onClose}
      title="Tinjau bukti pembayaran"
      description={`${order.id} · ${order.customerName}`}
      size="lg"
      footer={
        rejecting ? (
          <>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setRejecting(false)
                setError('')
              }}
            >
              Kembali
            </button>
            <button type="button" className="btn-danger" onClick={handleReject}>
              <XCircle className="h-4 w-4" /> Tolak pembayaran
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn-secondary" onClick={onClose}>
              Tutup
            </button>
            <button
              type="button"
              className="btn-danger"
              onClick={() => {
                setRejecting(true)
                setError('')
              }}
            >
              <XCircle className="h-4 w-4" /> Tolak
            </button>
            <button type="button" className="btn-primary" onClick={handleApprove}>
              <BadgeCheck className="h-4 w-4" /> Setujui pembayaran
            </button>
          </>
        )
      }
    >
      <div className="grid gap-5 sm:grid-cols-[1.1fr_0.9fr]">
        <div>
          <div className="overflow-hidden rounded-xl border border-line bg-cream/50">
            <SafeImage
              src={order.payment.proofImage}
              alt={`Bukti pembayaran ${order.id}`}
              className="max-h-[360px] w-full"
              imgClassName="object-contain"
            />
          </div>
          <p className="mt-2 text-[10px] leading-relaxed text-muted">
            Periksa nominal, tujuan transfer, dan kecocokan nama pengirim. Gambar demo disimpan lokal di
            browser.
          </p>
        </div>

        <div className="space-y-3">
          <div className="rounded-xl border border-line bg-white p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-semibold text-muted">Status pembayaran</span>
              <PaymentStatusBadge status={order.payment.status} />
            </div>
            <p className="mt-3 font-display text-2xl font-bold text-forest">{formatIDR(order.payment.amount)}</p>
            <p className="mt-0.5 text-[10.5px] text-muted">{paymentMethodLabels[order.payment.method]}</p>
          </div>

          <div className="rounded-xl border border-line bg-white p-3.5 text-[10.5px]">
            <div className="space-y-1.5">
              <div className="flex justify-between gap-2">
                <span className="text-muted">Pengirim</span>
                <span className="text-right font-medium text-ink">{order.payment.senderName ?? '-'}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted">Bank pengirim</span>
                <span className="text-right text-ink">{order.payment.senderBank ?? '-'}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted">Diunggah</span>
                <span className="text-right text-ink">
                  {order.payment.submittedAt ? formatDateTime(order.payment.submittedAt) : '-'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted">Pembeli</span>
                <span className="text-right text-ink">{order.customerName}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted">Total pesanan</span>
                <span className="text-right font-semibold text-ink">{formatIDR(order.total)}</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-line bg-cream/60 p-3.5">
            <p className="text-[10.5px] font-semibold text-ink">Produk</p>
            <ul className="mt-1.5 space-y-1 text-[10px] text-muted">
              {order.items.map((item) => (
                <li key={item.productId} className="flex justify-between gap-2">
                  <span className="line-clamp-1">
                    {item.name} × {item.quantity}
                  </span>
                  <span className="shrink-0">{formatIDR(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
          </div>

          {rejecting && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3.5">
              <label htmlFor="reject-reason" className="text-[11px] font-semibold text-red-800">
                Alasan penolakan
              </label>
              <textarea
                id="reject-reason"
                value={reason}
                onChange={(event) => {
                  setReason(event.target.value)
                  setError('')
                }}
                rows={4}
                placeholder="Contoh: Nominal transfer tidak sesuai dengan total pesanan."
                className="input mt-1.5 border-red-200 bg-white text-xs focus:border-red-400 focus:ring-red-100"
              />
              {error ? (
                <p className="mt-1.5 text-[10.5px] font-medium text-red-600">{error}</p>
              ) : (
                <p className="mt-1.5 text-[10px] leading-relaxed text-red-700/80">
                  Alasan akan terlihat oleh pembeli. Mereka dapat mengunggah bukti baru.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
