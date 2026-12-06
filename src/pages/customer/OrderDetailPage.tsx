import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, MapPin, ReceiptText, ShieldCheck, Truck, UploadCloud } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { useCurrentUser } from '../../store/selectors'
import { Breadcrumbs } from '../../components/common/SectionHeading'
import { EmptyState } from '../../components/common/EmptyState'
import { OrderStatusBadge, PaymentStatusBadge } from '../../components/common/StatusBadge'
import { OrderTimeline, OrderTracker } from '../../components/dashboard/OrderTracker'
import { Modal } from '../../components/common/Modal'
import { SafeImage } from '../../components/common/SafeImage'
import { formatDate, formatDateTime, formatIDR } from '../../lib/format'
import { paymentMethodLabels } from '../../lib/constants'

export function OrderDetailPage() {
  const { orderId } = useParams()
  const user = useCurrentUser()
  const orders = useAppStore((state) => state.orders)
  const sellers = useAppStore((state) => state.sellers)
  const [proofOpen, setProofOpen] = useState(false)
  const order = orders.find((candidate) => candidate.id === orderId)

  if (!order || order.customerId !== user?.id) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={<ReceiptText className="h-6 w-6" />}
          title="Pesanan tidak ditemukan"
          message="Pesanan ini tidak tersedia untuk akunmu. Kembali ke daftar pesanan untuk melihat riwayat belanja."
          action={
            <Link to="/orders" className="btn-primary">
              Kembali ke pesanan
            </Link>
          }
        />
      </div>
    )
  }

  const canUpload =
    order.status === 'pending_payment' &&
    (order.payment.status === 'unpaid' || order.payment.status === 'rejected')

  return (
    <div>
      <div className="border-b border-line/70 bg-white/40">
        <div className="container-page py-7 sm:py-9">
          <Breadcrumbs
            items={[
              { label: 'Beranda', to: '/' },
              { label: 'Pesanan saya', to: '/orders' },
              { label: order.id },
            ]}
          />
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11.5px] font-semibold text-moss">Detail pesanan</p>
              <h1 className="mt-1 font-display text-[28px] font-semibold tracking-tight text-forest-deep sm:text-[36px]">
                {order.id}
              </h1>
              <p className="mt-1.5 text-xs text-muted">
                Dibuat {formatDate(order.createdAt)} · {order.items.reduce((sum, item) => sum + item.quantity, 0)} item
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <OrderStatusBadge status={order.status} />
              <PaymentStatusBadge status={order.payment.status} />
            </div>
          </div>
        </div>
      </div>

      <div className="container-page py-7 sm:py-10">
        <div className="rounded-[22px] border border-line bg-white p-5 shadow-soft sm:p-6">
          <h2 className="font-display text-lg font-semibold text-ink">Progres pesanan</h2>
          <div className="mt-5">
            <OrderTracker order={order} />
          </div>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_340px] lg:items-start">
          <div className="space-y-5">
            <div className="rounded-[22px] border border-line bg-white shadow-soft">
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <h2 className="font-display text-lg font-semibold text-ink">Produk pesanan</h2>
                <span className="text-[10.5px] text-muted">
                  {new Set(order.items.map((item) => item.sellerId)).size} toko
                </span>
              </div>
              <div className="divide-y divide-line px-5">
                {order.items.map((item) => {
                  const seller = sellers.find((candidate) => candidate.id === item.sellerId)
                  return (
                    <div key={item.productId} className="flex gap-3.5 py-4">
                      <SafeImage src={item.image} alt={item.name} className="h-16 w-16 shrink-0 rounded-xl" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-semibold text-ink">{item.name}</p>
                        <p className="mt-0.5 text-[10.5px] text-muted">{seller?.storeName}</p>
                        <p className="mt-1 text-[10.5px] text-muted">
                          {item.quantity} × {formatIDR(item.price)}
                        </p>
                      </div>
                      <p className="text-xs font-semibold text-forest">{formatIDR(item.price * item.quantity)}</p>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[22px] border border-line bg-white p-5 shadow-soft">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-moss" />
                  <h2 className="font-display text-base font-semibold text-ink">Alamat pengiriman</h2>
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
              </div>
              <div className="rounded-[22px] border border-line bg-white p-5 shadow-soft">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-moss" />
                  <h2 className="font-display text-base font-semibold text-ink">Pembayaran</h2>
                </div>
                <div className="mt-3 space-y-2 text-[11px]">
                  <div className="flex justify-between gap-2">
                    <span className="text-muted">Metode</span>
                    <span className="font-medium text-ink">{paymentMethodLabels[order.payment.method]}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted">Status</span>
                    <PaymentStatusBadge status={order.payment.status} />
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted">Jumlah</span>
                    <span className="font-semibold text-ink">{formatIDR(order.payment.amount)}</span>
                  </div>
                  {order.payment.verifiedAt && (
                    <div className="flex justify-between gap-2">
                      <span className="text-muted">Diverifikasi</span>
                      <span className="text-ink">{formatDateTime(order.payment.verifiedAt)}</span>
                    </div>
                  )}
                </div>
                {order.payment.status === 'rejected' && order.payment.rejectionReason && (
                  <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-2.5 py-2 text-[10.5px] leading-relaxed text-red-700">
                    {order.payment.rejectionReason}
                  </p>
                )}
                {order.payment.proofImage && (
                  <button
                    type="button"
                    onClick={() => setProofOpen(true)}
                    className="mt-3 flex w-full items-center gap-2.5 rounded-xl border border-line p-2 text-left transition hover:border-sage"
                  >
                    <img
                      src={order.payment.proofImage}
                      alt="Bukti pembayaran"
                      className="h-12 w-14 rounded-lg border border-line object-cover"
                    />
                    <div>
                      <p className="text-[10.5px] font-semibold text-ink">Lihat bukti pembayaran</p>
                      <p className="text-[9.5px] text-muted">
                        {order.payment.submittedAt ? formatDateTime(order.payment.submittedAt) : 'Sudah diunggah'}
                      </p>
                    </div>
                  </button>
                )}
                {canUpload && (
                  <Link to={`/payment/${order.id}`} className="btn-primary btn-sm mt-3 w-full">
                    <UploadCloud className="h-3.5 w-3.5" />
                    {order.payment.status === 'rejected' ? 'Unggah bukti baru' : 'Unggah bukti bayar'}
                  </Link>
                )}
              </div>
            </div>

            <div className="rounded-[22px] border border-line bg-white p-5 shadow-soft">
              <h2 className="font-display text-base font-semibold text-ink">Riwayat pesanan</h2>
              <div className="mt-4">
                <OrderTimeline order={order} />
              </div>
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-[88px]">
            <div className="rounded-[22px] border border-line bg-white p-5 shadow-soft">
              <h2 className="font-display text-lg font-semibold text-ink">Ringkasan pembayaran</h2>
              <div className="mt-3 space-y-2 text-[11px]">
                <div className="flex justify-between text-muted">
                  <span>Subtotal</span>
                  <span className="text-ink">{formatIDR(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Pengiriman</span>
                  <span>{order.shippingCost > 0 ? formatIDR(order.shippingCost) : 'Dikoordinasikan'}</span>
                </div>
              </div>
              <div className="mt-3 flex items-end justify-between border-t border-line pt-3">
                <span className="text-xs font-semibold text-ink">Total</span>
                <span className="font-display text-2xl font-bold text-forest">{formatIDR(order.total)}</span>
              </div>
              {canUpload && (
                <Link to={`/payment/${order.id}`} className="btn-primary mt-4 w-full">
                  <UploadCloud className="h-4 w-4" /> Lanjutkan pembayaran
                </Link>
              )}
              <Link to="/orders" className="btn-secondary mt-2 w-full">
                <ArrowLeft className="h-3.5 w-3.5" /> Semua pesanan
              </Link>
            </div>

            <div className="rounded-[22px] border border-line bg-sand-light/60 p-4">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-forest" />
                <p className="text-[11.5px] font-semibold text-ink">Pengiriman dikoordinasikan</p>
              </div>
              <p className="mt-1.5 text-[10.5px] leading-relaxed text-muted">
                Untuk reptil hidup, admin akan menghubungi nomor {order.shipping.phone} setelah pembayaran
                terverifikasi untuk menyepakati jadwal kirim.
              </p>
            </div>

            <div className="rounded-[22px] border border-line bg-white p-4">
              <p className="text-[11px] font-semibold text-ink">Butuh bantuan?</p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
                Sertakan nomor pesanan saat menghubungi tim ReptiMart.
              </p>
              <a href="mailto:halo@reptimart.id" className="mt-2 inline-flex text-[11px] font-semibold text-forest">
                halo@reptimart.id
              </a>
            </div>
          </aside>
        </div>
      </div>

      <Modal open={proofOpen} onClose={() => setProofOpen(false)} title="Bukti pembayaran" size="lg">
        {order.payment.proofImage && (
          <img
            src={order.payment.proofImage}
            alt="Bukti pembayaran"
            className="max-h-[65vh] w-full rounded-xl border border-line object-contain"
          />
        )}
        <div className="mt-3 flex items-center justify-between text-[11px] text-muted">
          <span>Status: </span>
          <PaymentStatusBadge status={order.payment.status} />
        </div>
      </Modal>
    </div>
  )
}
