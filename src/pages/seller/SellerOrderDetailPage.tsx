import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ClipboardList,
  Info,
  MapPin,
  MessageCircle,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react'
import { useCurrentSeller } from '../../store/selectors'
import { useAppStore } from '../../store/useAppStore'
import { PageHeader } from '../../components/dashboard/PageHeader'
import { EmptyState } from '../../components/common/EmptyState'
import { OrderStatusBadge, PaymentStatusBadge } from '../../components/common/StatusBadge'
import { OrderTimeline, OrderTracker } from '../../components/dashboard/OrderTracker'
import { SafeImage } from '../../components/common/SafeImage'
import { sellerSubtotal } from '../../lib/analytics'
import { formatDate, formatDateTime, formatIDR } from '../../lib/format'
import { paymentMethodLabels } from '../../lib/constants'

export function SellerOrderDetailPage() {
  const { orderId } = useParams()
  const seller = useCurrentSeller()
  const orders = useAppStore((state) => state.orders)
  const order = orders.find((candidate) => candidate.id === orderId)

  if (!seller) return null

  if (!order || !order.items.some((item) => item.sellerId === seller.id)) {
    return (
      <div>
        <PageHeader title="Pesanan tidak ditemukan" />
        <EmptyState
          icon={<ReceiptText className="h-6 w-6" />}
          title="Pesanan tidak tersedia"
          message="Pesanan ini tidak memuat produk tokomu, atau sudah tidak ada. Kembali ke daftar pesanan untuk melihat pesanan lain."
          action={
            <Link to="/seller/orders" className="btn-primary">
              Kembali ke pesanan
            </Link>
          }
        />
      </div>
    )
  }

  const ownItems = order.items.filter((item) => item.sellerId === seller.id)
  const ownSubtotal = sellerSubtotal(order, seller.id)
  const phone = order.shipping.phone.replace(/\D/g, '').replace(/^0/, '62')

  return (
    <div>
      <PageHeader
        title={order.id}
        description={`Dibuat ${formatDate(order.createdAt)} untuk ${order.customerName}.`}
        breadcrumb={[
          { label: 'Dashboard', to: '/seller' },
          { label: 'Pesanan', to: '/seller/orders' },
          { label: order.id },
        ]}
        action={
          <Link to="/seller/orders" className="btn-secondary btn-sm">
            <ArrowLeft className="h-3.5 w-3.5" /> Semua pesanan
          </Link>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <OrderStatusBadge status={order.status} />
        <PaymentStatusBadge status={order.payment.status} />
        <span className="text-[10.5px] text-muted">Terakhir diperbarui {formatDateTime(order.updatedAt)}</span>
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

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_330px] lg:items-start">
        <div className="space-y-5">
          <section className="rounded-[22px] border border-line bg-white shadow-soft">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-moss" />
                <h2 className="font-display text-lg font-semibold text-ink">Produk tokomu</h2>
              </div>
              <span className="text-[10.5px] text-muted">{ownItems.length} produk</span>
            </div>
            <div className="divide-y divide-line px-5">
              {ownItems.map((item) => (
                <div key={item.productId} className="flex gap-3.5 py-4">
                  <SafeImage src={item.image} alt={item.name} className="h-16 w-16 shrink-0 rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold text-ink">{item.name}</p>
                    <p className="mt-1 text-[10.5px] text-muted">
                      {item.quantity} × {formatIDR(item.price)}
                    </p>
                  </div>
                  <p className="shrink-0 text-xs font-semibold text-forest">
                    {formatIDR(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between border-t border-line bg-cream/50 px-5 py-3.5">
              <span className="text-xs font-semibold text-ink">Subtotal tokomu</span>
              <span className="font-display text-lg font-bold text-forest">{formatIDR(ownSubtotal)}</span>
            </div>
          </section>

          <section className="grid gap-4 sm:grid-cols-2">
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
                  Catatan pembeli: {order.shipping.notes}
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
            </div>

            <div className="rounded-[22px] border border-line bg-white p-5 shadow-soft">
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
                  <span className="text-muted">Total pesanan</span>
                  <span className="font-medium text-ink">{formatIDR(order.total)}</span>
                </div>
                {order.payment.verifiedAt && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted">Diverifikasi</span>
                    <span className="text-ink">{formatDateTime(order.payment.verifiedAt)}</span>
                  </div>
                )}
              </div>
              <p className="mt-3 rounded-lg bg-cream/70 px-2.5 py-2 text-[10px] leading-relaxed text-muted">
                Bukti pembayaran hanya dapat dilihat admin. Status pembayaran di atas menunjukkan
                apakah pesanan sudah siap kamu proses.
              </p>
            </div>
          </section>

          <section className="rounded-[22px] border border-line bg-white p-5 shadow-soft">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-moss" />
              <h2 className="font-display text-base font-semibold text-ink">Riwayat pesanan</h2>
            </div>
            <div className="mt-4">
              <OrderTimeline order={order} />
            </div>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-[88px]">
          <div className="rounded-[22px] border border-line bg-white p-5 shadow-soft">
            <h2 className="font-display text-lg font-semibold text-ink">Ringkasan</h2>
            <div className="mt-3 space-y-2 text-[11px]">
              <div className="flex justify-between gap-2">
                <span className="text-muted">Nomor pesanan</span>
                <span className="font-medium text-ink">{order.id}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted">Tanggal</span>
                <span className="text-ink">{formatDate(order.createdAt, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted">Produk tokomu</span>
                <span className="text-ink">{ownItems.reduce((sum, item) => sum + item.quantity, 0)} unit</span>
              </div>
            </div>
            <div className="mt-3 flex items-end justify-between border-t border-line pt-3">
              <span className="text-xs font-semibold text-ink">Subtotal</span>
              <span className="font-display text-xl font-bold text-forest">{formatIDR(ownSubtotal)}</span>
            </div>
          </div>

          <div className="rounded-[22px] border border-sand-deep/40 bg-sand-light/60 p-4">
            <div className="flex items-start gap-2">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
              <div>
                <p className="text-[11.5px] font-semibold text-ink">Status dikelola admin</p>
                <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
                  Admin memverifikasi pembayaran dan memperbarui status pesanan. Siapkan produk dan
                  koordinasikan pengiriman melalui admin setelah status berubah menjadi diproses.
                </p>
              </div>
            </div>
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
  )
}
