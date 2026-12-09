import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Package, ReceiptText, Search, ShoppingBag, UploadCloud } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { useCurrentUser } from '../../store/selectors'
import { OrderStatusBadge, PaymentStatusBadge } from '../../components/common/StatusBadge'
import { EmptyState } from '../../components/common/EmptyState'
import { SafeImage } from '../../components/common/SafeImage'
import { formatDate, formatIDR, cn } from '../../lib/format'
import { orderStatusLabels, paymentMethodLabels } from '../../lib/constants'

const tabs = [
  { key: 'all', label: 'Semua' },
  { key: 'pending', label: 'Menunggu pembayaran' },
  { key: 'active', label: 'Diproses' },
  { key: 'completed', label: 'Selesai' },
  { key: 'cancelled', label: 'Dibatalkan' },
] as const

type TabKey = (typeof tabs)[number]['key']

export function OrdersPage() {
  const user = useCurrentUser()
  const orders = useAppStore((state) => state.orders)
  const navigate = useNavigate()
  const [tab, setTab] = useState<TabKey>('all')
  const [query, setQuery] = useState('')

  const myOrders = useMemo(
    () =>
      orders
        .filter((order) => order.customerId === user?.id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [orders, user?.id],
  )

  const counts = {
    all: myOrders.length,
    pending: myOrders.filter((order) => order.status === 'pending_payment').length,
    active: myOrders.filter((order) => ['paid', 'processing', 'shipped'].includes(order.status)).length,
    completed: myOrders.filter((order) => order.status === 'completed').length,
    cancelled: myOrders.filter((order) => order.status === 'cancelled').length,
  }
  const totalSpent = myOrders
    .filter((order) => order.payment.status === 'paid')
    .reduce((sum, order) => sum + order.total, 0)

  const filtered = myOrders.filter((order) => {
    const matchesTab =
      tab === 'all'
        ? true
        : tab === 'pending'
          ? order.status === 'pending_payment'
          : tab === 'active'
            ? ['paid', 'processing', 'shipped'].includes(order.status)
            : tab === 'completed'
              ? order.status === 'completed'
              : order.status === 'cancelled'
    const search = query.trim().toLowerCase()
    const matchesQuery =
      !search ||
      order.id.toLowerCase().includes(search) ||
      order.items.some((item) => item.name.toLowerCase().includes(search))
    return matchesTab && matchesQuery
  })

  return (
    <div>
      <div className="border-b border-line/70 bg-white/40">
        <div className="container-page py-7 sm:py-9">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[11.5px] font-semibold text-moss">Akun pembeli</p>
              <h1 className="mt-1.5 font-display text-[30px] font-semibold tracking-tight text-forest-deep sm:text-[38px]">
                Pesanan saya
              </h1>
              <p className="mt-1.5 text-sm text-muted">
                Pantau pembayaran, status pemrosesan, dan riwayat belanja dari satu tempat.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <div className="rounded-xl border border-line bg-white px-3 py-2.5 shadow-sm">
                <p className="text-[10px] text-muted">Total pesanan</p>
                <p className="mt-0.5 font-display text-lg font-semibold text-ink">{counts.all}</p>
              </div>
              <div className="rounded-xl border border-line bg-white px-3 py-2.5 shadow-sm">
                <p className="text-[10px] text-muted">Sedang diproses</p>
                <p className="mt-0.5 font-display text-lg font-semibold text-ink">{counts.active}</p>
              </div>
              <div className="rounded-xl border border-line bg-white px-3 py-2.5 shadow-sm">
                <p className="text-[10px] text-muted">Total belanja</p>
                <p className="mt-0.5 font-display text-lg font-semibold text-forest">{formatIDR(totalSpent)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-page py-7 sm:py-10">
        <div className="flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
            {tabs.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={cn(
                  'shrink-0 rounded-full px-3 py-1.5 text-[11.5px] font-medium transition',
                  tab === item.key
                    ? 'bg-forest text-cream'
                    : 'text-muted hover:bg-sage-pale hover:text-forest',
                )}
              >
                {item.label}
                <span className={cn('ml-1.5 text-[10px]', tab === item.key ? 'text-cream/60' : 'text-muted/60')}>
                  {counts[item.key]}
                </span>
              </button>
            ))}
          </div>
          <div className="relative sm:w-[260px]">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nomor pesanan atau produk"
              className="input h-9 rounded-full pl-9 text-xs"
              aria-label="Cari pesanan"
            />
          </div>
        </div>

        <div className="mt-5">
          {filtered.length === 0 ? (
            <EmptyState
              icon={myOrders.length === 0 ? <ShoppingBag className="h-6 w-6" /> : <Search className="h-6 w-6" />}
              title={myOrders.length === 0 ? 'Belum ada pesanan' : 'Pesanan tidak ditemukan'}
              message={
                myOrders.length === 0
                  ? 'Mulai belanja kebutuhan reptilmu. Setiap pesanan dan status pembayarannya akan tercatat di sini.'
                  : 'Coba ubah kata kunci atau pilih tab status lain untuk melihat pesanan.'
              }
              action={
                myOrders.length === 0 ? (
                  <Link to="/shop" className="btn-primary">
                    Mulai belanja <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('')
                      setTab('all')
                    }}
                    className="btn-secondary"
                  >
                    Reset pencarian
                  </button>
                )
              }
            />
          ) : (
            <div className="space-y-3">
              {filtered.map((order) => {
                const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)
                const canUpload =
                  order.status === 'pending_payment' &&
                  (order.payment.status === 'unpaid' || order.payment.status === 'rejected')
                return (
                  <article key={order.id} className="rounded-[20px] border border-line bg-white p-4 shadow-soft sm:p-5">
                    <div className="flex flex-col gap-3 border-b border-line pb-3.5 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[12.5px] font-semibold text-ink">{order.id}</p>
                          <OrderStatusBadge status={order.status} />
                          <PaymentStatusBadge status={order.payment.status} />
                        </div>
                        <p className="mt-1 text-[10.5px] text-muted">
                          Dibuat {formatDate(order.createdAt, { hour: '2-digit', minute: '2-digit' })} ·{' '}
                          {orderStatusLabels[order.status]}
                        </p>
                      </div>
                      <p className="text-[10.5px] text-muted sm:text-right">
                        {paymentMethodLabels[order.payment.method]}
                        <br />
                        {itemCount} item dari {new Set(order.items.map((item) => item.sellerId)).size} toko
                      </p>
                    </div>

                    <div className="flex flex-col gap-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex shrink-0 -space-x-2">
                          {order.items.slice(0, 3).map((item) => (
                            <SafeImage
                              key={item.productId}
                              src={item.image}
                              alt={item.name}
                              className="h-11 w-11 rounded-lg border-2 border-white"
                            />
                          ))}
                          {order.items.length > 3 && (
                            <span className="flex h-11 w-11 items-center justify-center rounded-lg border-2 border-white bg-sage-pale text-[10px] font-semibold text-forest">
                              +{order.items.length - 3}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-ink">{order.items[0]?.name}</p>
                          <p className="mt-0.5 text-[10.5px] text-muted">
                            {order.items.length > 1 ? `dan ${order.items.length - 1} produk lainnya` : '1 produk'}
                          </p>
                        </div>
                      </div>
                      <div className="text-left sm:text-right">
                        <p className="text-[10px] text-muted">Total pesanan</p>
                        <p className="font-display text-lg font-bold text-forest">{formatIDR(order.total)}</p>
                      </div>
                    </div>

                    <div className="flex flex-col-reverse gap-2 border-t border-line pt-3.5 sm:flex-row sm:justify-end">
                      {canUpload && (
                        <button
                          type="button"
                          onClick={() => navigate(`/payment/${order.id}`)}
                          className="btn-primary btn-sm"
                        >
                          <UploadCloud className="h-3.5 w-3.5" /> Unggah bukti bayar
                        </button>
                      )}
                      <Link to={`/orders/${order.id}`} className="btn-secondary btn-sm">
                        <ReceiptText className="h-3.5 w-3.5" /> Lihat detail
                      </Link>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-[10.5px] text-muted">
          <Package className="h-3.5 w-3.5" /> Butuh bantuan pesanan? Hubungi halo@reptimart.id
        </div>
      </div>
    </div>
  )
}
