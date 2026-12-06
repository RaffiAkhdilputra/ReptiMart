import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  ClipboardList,
  MapPin,
  MessageCircle,
  ReceiptText,
  ShieldCheck,
  Truck,
  XCircle,
} from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { PageHeader } from '../../components/dashboard/PageHeader'
import { EmptyState } from '../../components/common/EmptyState'
import { Modal } from '../../components/common/Modal'
import { OrderStatusBadge, PaymentStatusBadge } from '../../components/common/StatusBadge'
import { OrderTimeline, OrderTracker } from '../../components/dashboard/OrderTracker'
import { PaymentReviewModal } from '../../components/admin/PaymentReviewModal'
import { SafeImage } from '../../components/common/SafeImage'
import type { OrderStatus } from '../../types'
import { formatDate, formatDateTime, formatIDR } from '../../lib/format'
import { orderStatusLabels, paymentMethodLabels } from '../../lib/constants'

const nextStatuses: Record<OrderStatus, OrderStatus[]> = {
  pending_payment: ['cancelled'],
  paid: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['completed'],
  completed: [],
  cancelled: [],
}

const notes: Partial<Record<OrderStatus, string>> = {
  processing: 'Pembayaran terverifikasi, pesanan mulai disiapkan penjual.',
  shipped: 'Pesanan diserahkan ke kurir, pengiriman dikoordinasikan admin.',
  completed: 'Pesanan diterima pembeli dengan baik.',
  cancelled: 'Pesanan dibatalkan oleh admin.',
}

export function AdminOrderDetailPage() {
  const { orderId } = useParams()
  const orders = useAppStore((state) => state.orders)
  const sellers = useAppStore((state) => state.sellers)
  const updateOrderStatus = useAppStore((state) => state.updateOrderStatus)
  const pushToast = useAppStore((state) => state.pushToast)
  const order = orders.find((candidate) => candidate.id === orderId)

  const [reviewOpen, setReviewOpen] = useState(false)
  const [proofOpen, setProofOpen] = useState(false)
  const [statusTarget, setStatusTarget] = useState<OrderStatus | null>(null)
  const [note, setNote] = useState('')
  const [statusError, setStatusError] = useState('')

  if (!order) {
    return (
      <div>
        <PageHeader title="Pesanan tidak ditemukan" />
        <EmptyState
          icon={<ReceiptText className="h-6 w-6" />}
          title="Pesanan tidak tersedia"
          message="Nomor pesanan ini tidak ditemukan. Kembali ke daftar pesanan untuk mengelola pesanan lain."
          action={
            <Link to="/admin/orders" className="btn-primary">
              Kembali ke pesanan
            </Link>
          }
        />
      </div>
    )
  }

  const phone = order.shipping.phone.replace(/\D/g, '').replace(/^0/, '62')
  const storeNames = Array.from(
    new Set(
      order.items.map(
        (item) => sellers.find((seller) => seller.id === item.sellerId)?.storeName ?? 'Toko ReptiMart',
      ),
    ),
  )

  function openStatus(target: OrderStatus) {
    setStatusTarget(target)
    setNote(notes[target] ?? '')
    setStatusError('')
  }

  function handleStatusUpdate() {
    if (!order || !statusTarget) return
    if (statusTarget === 'cancelled' && note.trim().length < 5) {
      setStatusError('Tulis alasan pembatalan agar pembeli memahami perubahan ini.')
      return
    }
    const result = updateOrderStatus(order.id, statusTarget, note.trim() || undefined)
    if (!result.ok) {
      pushToast('error', 'Gagal mengubah status', result.error)
      return
    }
    pushToast('success', 'Status pesanan diperbarui', `${order.id} → ${orderStatusLabels[statusTarget]}.`)
    setStatusTarget(null)
    setNote('')
  }

  const availableStatuses = nextStatuses[order.status]
  const canVerify = order.payment.status === 'awaiting_verification'
  const hasProof = Boolean(order.payment.proofImage)

  return (
    <div>
      <PageHeader
        title={order.id}
        description={`${order.customerName} · dibuat ${formatDate(order.createdAt)}`}
        breadcrumb={[
          { label: 'Dashboard', to: '/admin' },
          { label: 'Pesanan', to: '/admin/orders' },
          { label: order.id },
        ]}
        action={
          <Link to="/admin/orders" className="btn-secondary btn-sm">
            <ArrowLeft className="h-3.5 w-3.5" /> Semua pesanan
          </Link>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <OrderStatusBadge status={order.status} />
        <PaymentStatusBadge status={order.payment.status} />
        <span className="text-[10.5px] text-muted">Diperbarui {formatDateTime(order.updatedAt)}</span>
      </div>

      <div className="rounded-[22px] border border-line bg-white p-5 shadow-soft sm:p-6">
        <div className="flex items-center gap-2">
          <Truck className="h-4 w-4 text-moss" />
          <h2 className="font-display text-lg font-semibold text-ink">Progres pesanan</h2>
        </div>
        <div className="mt-5">
          <OrderTracker order={order} />
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_340px] lg:items-start">
        <div className="space-y-5">
          <section className="rounded-[22px] border border-line bg-white shadow-soft">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div className="flex items-center gap-2">
                <ClipboardList className="h-4 w-4 text-moss" />
                <h2 className="font-display text-lg font-semibold text-ink">Produk pesanan</h2>
              </div>
              <span className="text-[10.5px] text-muted">{storeNames.length} toko</span>
            </div>
            <div className="divide-y divide-line px-5">
              {order.items.map((item) => {
                const store = sellers.find((seller) => seller.id === item.sellerId)
                return (
                  <div key={item.productId} className="flex gap-3.5 py-4">
                    <SafeImage src={item.image} alt={item.name} className="h-16 w-16 shrink-0 rounded-xl" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold text-ink">{item.name}</p>
                      <p className="mt-0.5 text-[10.5px] text-muted">{store?.storeName ?? 'Toko'}</p>
                      <p className="mt-1 text-[10.5px] text-muted">
                        {item.quantity} × {formatIDR(item.price)}
                      </p>
                    </div>
                    <p className="shrink-0 text-xs font-semibold text-forest">
                      {formatIDR(item.price * item.quantity)}
                    </p>
                  </div>
                )
              })}
            </div>
            <div className="border-t border-line bg-cream/50 px-5 py-3.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-muted">Subtotal</span>
                <span className="font-medium text-ink">{formatIDR(order.subtotal)}</span>
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11px]">
                <span className="text-muted">Pengiriman</span>
                <span className="text-ink">{order.shippingCost > 0 ? formatIDR(order.shippingCost) : 'Dikoordinasikan'}</span>
              </div>
              <div className="mt-2 flex items-end justify-between border-t border-line pt-2">
                <span className="text-xs font-semibold text-ink">Total</span>
                <span className="font-display text-xl font-bold text-forest">{formatIDR(order.total)}</span>
              </div>
            </div>
          </section>

          <div className="grid gap-4 sm:grid-cols-2">
            <section className="rounded-[22px] border border-line bg-white p-5 shadow-soft">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-moss" />
                <h2 className="font-display text-base font-semibold text-ink">Pengiriman</h2>
              </div>
              <p className="mt-3 text-[12px] font-semibold text-ink">{order.shipping.recipient}</p>
              <p className="mt-0.5 text-[11px] text-muted">{order.shipping.phone}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">
                {order.shipping.address}, {order.shipping.city} {order.shipping.postalCode}
              </p>
              {order.shipping.notes && (
                <p className="mt-2 rounded-lg bg-cream/80 px-2.5 py-2 text-[10.5px] leading-relaxed text-muted">
                  Catatan: {order.shipping.notes}
                </p>
              )}
              <a
                href={`https://wa.me/${phone}`}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary btn-sm mt-3 w-full"
              >
                <MessageCircle className="h-3.5 w-3.5" /> Hubungi pembeli
              </a>
            </section>

            <section className="rounded-[22px] border border-line bg-white p-5 shadow-soft">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-moss" />
                <h2 className="font-display text-base font-semibold text-ink">Pembayaran</h2>
              </div>
              <div className="mt-3 space-y-2 text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted">Metode</span>
                  <span className="font-medium text-ink">{paymentMethodLabels[order.payment.method]}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted">Status</span>
                  <PaymentStatusBadge status={order.payment.status} />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted">Nominal</span>
                  <span className="font-semibold text-ink">{formatIDR(order.payment.amount)}</span>
                </div>
                {order.payment.submittedAt && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted">Diunggah</span>
                    <span className="text-right text-ink">{formatDateTime(order.payment.submittedAt)}</span>
                  </div>
                )}
              </div>
              {order.payment.status === 'rejected' && order.payment.rejectionReason && (
                <p className="mt-2 rounded-lg border border-red-200 bg-red-50 px-2.5 py-2 text-[10px] leading-relaxed text-red-700">
                  {order.payment.rejectionReason}
                </p>
              )}
              {hasProof ? (
                <button
                  type="button"
                  onClick={() => (canVerify ? setReviewOpen(true) : setProofOpen(true))}
                  className="mt-3 flex w-full items-center gap-2.5 rounded-xl border border-line p-2 text-left transition hover:border-sage"
                >
                  <img
                    src={order.payment.proofImage}
                    alt="Bukti pembayaran"
                    className="h-12 w-14 rounded-lg border border-line object-cover"
                  />
                  <div>
                    <p className="text-[10.5px] font-semibold text-ink">
                      {canVerify ? 'Tinjau bukti pembayaran' : 'Lihat bukti pembayaran'}
                    </p>
                    <p className="text-[9.5px] text-muted">
                      {order.payment.senderName ?? 'Pengirim belum diisi'}
                    </p>
                  </div>
                </button>
              ) : (
                <p className="mt-3 rounded-lg bg-cream/70 px-2.5 py-2 text-[10px] leading-relaxed text-muted">
                  Pembeli belum mengunggah bukti pembayaran.
                </p>
              )}
              {canVerify && (
                <button type="button" onClick={() => setReviewOpen(true)} className="btn-primary btn-sm mt-3 w-full">
                  <BadgeCheck className="h-3.5 w-3.5" /> Verifikasi sekarang
                </button>
              )}
            </section>
          </div>

          <section className="rounded-[22px] border border-line bg-white p-5 shadow-soft">
            <h2 className="font-display text-base font-semibold text-ink">Riwayat pesanan</h2>
            <div className="mt-4">
              <OrderTimeline order={order} />
            </div>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-[88px]">
          <section className="rounded-[22px] border border-line bg-white p-5 shadow-soft">
            <h2 className="font-display text-lg font-semibold text-ink">Kelola status</h2>
            <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
              Perubahan status tercatat di riwayat dan terlihat oleh pembeli serta penjual.
            </p>
            {availableStatuses.length === 0 ? (
              <div className="mt-3 flex items-start gap-2 rounded-xl bg-cream/80 p-3 text-[10.5px] leading-relaxed text-muted">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-moss" />
                Pesanan ini sudah final dan tidak dapat diubah lagi.
              </div>
            ) : (
              <div className="mt-3 space-y-2">
                {availableStatuses.map((target) => (
                  <button
                    key={target}
                    type="button"
                    onClick={() => openStatus(target)}
                    disabled={target === 'processing' && order.payment.status !== 'paid'}
                    className={
                      target === 'cancelled'
                        ? 'btn-secondary btn-sm w-full justify-start border-red-200 text-red-600 hover:border-red-300 hover:bg-red-50'
                        : 'btn-secondary btn-sm w-full justify-start'
                    }
                  >
                    {target === 'cancelled' ? <XCircle className="h-3.5 w-3.5" /> : <Truck className="h-3.5 w-3.5" />}
                    Ubah ke {orderStatusLabels[target]}
                  </button>
                ))}
                {availableStatuses.includes('processing') && order.payment.status !== 'paid' && (
                  <p className="text-[10px] leading-relaxed text-amber-700">
                    Pembayaran harus terverifikasi sebelum pesanan dapat diproses.
                  </p>
                )}
              </div>
            )}
          </section>

          <section className="rounded-[22px] border border-line bg-white p-5 shadow-soft">
            <h2 className="font-display text-base font-semibold text-ink">Pembeli & toko</h2>
            <div className="mt-3 space-y-2 text-[10.5px]">
              <div className="flex justify-between gap-2">
                <span className="text-muted">Pembeli</span>
                <span className="text-right font-medium text-ink">{order.customerName}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted">Kota</span>
                <span className="text-right text-ink">{order.shipping.city}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted">Jumlah toko</span>
                <span className="text-right text-ink">{storeNames.length}</span>
              </div>
              <div className="border-t border-line pt-2">
                <p className="text-muted">Toko terlibat</p>
                <p className="mt-1 leading-relaxed text-ink">{storeNames.join(', ')}</p>
              </div>
            </div>
          </section>

          <div className="rounded-[22px] border border-line bg-sand-light/60 p-4">
            <div className="flex items-start gap-2">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
              <div>
                <p className="text-[11.5px] font-semibold text-ink">Pengiriman manual</p>
                <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
                  Reptil hidup dikirim melalui kurir khusus. Hubungi pembeli dan seller untuk
                  menyepakati jadwal sebelum menandai pesanan sebagai dikirim.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <PaymentReviewModal order={reviewOpen ? order : null} onClose={() => setReviewOpen(false)} />

      <Modal open={proofOpen} onClose={() => setProofOpen(false)} title="Bukti pembayaran" size="lg">
        {order.payment.proofImage && (
          <img
            src={order.payment.proofImage}
            alt={`Bukti pembayaran ${order.id}`}
            className="max-h-[65vh] w-full rounded-xl border border-line object-contain"
          />
        )}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
          <span>{order.payment.senderName ?? 'Pengirim belum diisi'} · {order.payment.senderBank ?? '-'}</span>
          <PaymentStatusBadge status={order.payment.status} />
        </div>
      </Modal>

      <Modal
        open={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        title={statusTarget ? `Ubah ke ${orderStatusLabels[statusTarget]}` : 'Ubah status'}
        description="Tulis catatan singkat. Catatan akan tampil di riwayat pesanan pembeli."
        size="sm"
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setStatusTarget(null)}>
              Batal
            </button>
            <button
              type="button"
              onClick={handleStatusUpdate}
              className={statusTarget === 'cancelled' ? 'btn-danger' : 'btn-primary'}
            >
              Simpan status
            </button>
          </>
        }
      >
        <div>
          <label htmlFor="status-note" className="label">
            Catatan {statusTarget === 'cancelled' && <span className="text-red-500">*</span>}
          </label>
          <textarea
            id="status-note"
            value={note}
            onChange={(event) => {
              setNote(event.target.value)
              setStatusError('')
            }}
            rows={4}
            className="input text-sm"
            placeholder="Contoh: Paket diserahkan ke kurir khusus pada pagi hari."
          />
          {statusError ? (
            <p className="mt-1.5 text-xs font-medium text-red-600">{statusError}</p>
          ) : (
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-muted">
              Status saat ini: {orderStatusLabels[order.status]}. Tindakan ini langsung tersimpan.
            </p>
          )}
        </div>
      </Modal>
    </div>
  )
}
