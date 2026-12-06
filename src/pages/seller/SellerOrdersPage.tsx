import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ClipboardList, PackageCheck, Search, ShoppingBag, Truck } from 'lucide-react'
import { useCurrentSeller } from '../../store/selectors'
import { useAppStore } from '../../store/useAppStore'
import { PageHeader } from '../../components/dashboard/PageHeader'
import { StatCard } from '../../components/dashboard/StatCard'
import { DataTable } from '../../components/dashboard/DataTable'
import type { Column } from '../../components/dashboard/DataTable'
import { EmptyState } from '../../components/common/EmptyState'
import { OrderStatusBadge, PaymentStatusBadge } from '../../components/common/StatusBadge'
import { SafeImage } from '../../components/common/SafeImage'
import type { Order, OrderStatus } from '../../types'
import { ordersForSeller, sellerSubtotal } from '../../lib/analytics'
import { formatDate, formatIDR } from '../../lib/format'
import { orderStatusLabels } from '../../lib/constants'

const statusOptions: { value: 'all' | OrderStatus; label: string }[] = [
  { value: 'all', label: 'Semua status' },
  { value: 'pending_payment', label: orderStatusLabels.pending_payment },
  { value: 'paid', label: orderStatusLabels.paid },
  { value: 'processing', label: orderStatusLabels.processing },
  { value: 'shipped', label: orderStatusLabels.shipped },
  { value: 'completed', label: orderStatusLabels.completed },
  { value: 'cancelled', label: orderStatusLabels.cancelled },
]

export function SellerOrdersPage() {
  const seller = useCurrentSeller()
  const allOrders = useAppStore((state) => state.orders)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'all' | OrderStatus>('all')

  const orders = useMemo(() => {
    if (!seller) return []
    return ordersForSeller(allOrders, seller.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }, [allOrders, seller])

  if (!seller) return null

  const filtered = orders.filter((order) => {
    const matchesStatus = status === 'all' || order.status === status
    const haystack = `${order.id} ${order.customerName} ${order.shipping.city} ${order.items
      .filter((item) => item.sellerId === seller.id)
      .map((item) => item.name)
      .join(' ')}`.toLowerCase()
    return matchesStatus && (!query.trim() || haystack.includes(query.toLowerCase()))
  })

  const needsAction = orders.filter((order) => order.status === 'paid' || order.status === 'processing').length
  const shipping = orders.filter((order) => order.status === 'shipped').length
  const completed = orders.filter((order) => order.status === 'completed').length
  const revenue = orders
    .filter((order) => order.payment.status === 'paid')
    .reduce((sum, order) => sum + sellerSubtotal(order, seller.id), 0)

  const columns: Column<Order>[] = [
    {
      key: 'order',
      header: 'Pesanan',
      render: (order) => (
        <div className="min-w-[150px]">
          <Link
            to={`/seller/orders/${order.id}`}
            className="text-[11.5px] font-semibold text-ink transition hover:text-forest"
          >
            {order.id}
          </Link>
          <p className="mt-0.5 text-[10px] text-muted">{formatDate(order.createdAt, { day: 'numeric', month: 'short', year: 'numeric' })}</p>
        </div>
      ),
    },
    {
      key: 'customer',
      header: 'Pembeli',
      render: (order) => (
        <div className="min-w-[120px]">
          <p className="text-[11.5px] font-medium text-ink">{order.customerName}</p>
          <p className="mt-0.5 text-[10px] text-muted">{order.shipping.city}</p>
        </div>
      ),
    },
    {
      key: 'items',
      header: 'Produk tokomu',
      render: (order) => {
        const own = order.items.filter((item) => item.sellerId === seller.id)
        return (
          <div className="flex min-w-[210px] items-center gap-2.5">
            <div className="flex -space-x-2">
              {own.slice(0, 3).map((item) => (
                <SafeImage
                  key={item.productId}
                  src={item.image}
                  alt={item.name}
                  className="h-8 w-8 shrink-0 rounded-lg border border-white"
                />
              ))}
            </div>
            <div className="min-w-0">
              <p className="line-clamp-1 text-[10.5px] font-medium text-ink">
                {own.map((item) => item.name).join(', ')}
              </p>
              <p className="text-[9.5px] text-muted">
                {own.reduce((sum, item) => sum + item.quantity, 0)} unit · {own.length} produk
              </p>
            </div>
          </div>
        )
      },
    },
    {
      key: 'total',
      header: 'Subtotal',
      render: (order) => (
        <span className="text-[11.5px] font-semibold text-forest">{formatIDR(sellerSubtotal(order, seller.id))}</span>
      ),
    },
    {
      key: 'payment',
      header: 'Pembayaran',
      render: (order) => <PaymentStatusBadge status={order.payment.status} />,
    },
    {
      key: 'status',
      header: 'Status',
      render: (order) => <OrderStatusBadge status={order.status} />,
    },
    {
      key: 'action',
      header: '',
      render: (order) => (
        <Link
          to={`/seller/orders/${order.id}`}
          className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-semibold text-forest"
        >
          Detail <ArrowRight className="h-3 w-3" />
        </Link>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Pesanan masuk"
        description="Pantau pesanan yang memuat produk tokomu. Status dan verifikasi pembayaran dikelola admin."
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total pesanan" value={orders.length} icon={ShoppingBag} hint="Semua waktu" />
        <StatCard label="Perlu ditindak" value={needsAction} icon={ClipboardList} accent="sand" hint="Dibayar / diproses" />
        <StatCard label="Dalam pengiriman" value={shipping} icon={Truck} hint="Dikoordinasikan admin" />
        <StatCard
          label="Pendapatan"
          value={formatIDR(revenue)}
          icon={PackageCheck}
          accent="sage"
          hint={`${completed} pesanan selesai`}
        />
      </div>

      <div className="mt-5 flex flex-col gap-3 rounded-[18px] border border-line bg-white p-3.5 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-[300px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari nomor, pembeli, atau produk"
            className="input h-9 rounded-full pl-9 text-xs"
            aria-label="Cari pesanan"
          />
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="seller-order-status" className="text-[10.5px] font-medium text-muted">
            Status
          </label>
          <select
            id="seller-order-status"
            value={status}
            onChange={(event) => setStatus(event.target.value as 'all' | OrderStatus)}
            className="input h-9 w-[180px] rounded-full py-0 text-xs"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={<ShoppingBag className="h-6 w-6" />}
            title={orders.length === 0 ? 'Belum ada pesanan' : 'Pesanan tidak ditemukan'}
            message={
              orders.length === 0
                ? 'Pesanan yang memuat produk tokomu akan muncul di sini setelah pembeli melakukan checkout.'
                : 'Coba ubah kata kunci atau pilih status lain untuk melihat pesanan.'
            }
            action={
              orders.length === 0 ? (
                <Link to="/seller/products" className="btn-primary">
                  Kelola produk
                </Link>
              ) : undefined
            }
          />
        </div>
      ) : (
        <>
          <div className="mt-4 hidden rounded-[18px] border border-line bg-white shadow-soft lg:block">
            <DataTable columns={columns} rows={filtered} />
          </div>

          <div className="mt-4 space-y-3 lg:hidden">
            {filtered.map((order) => {
              const own = order.items.filter((item) => item.sellerId === seller.id)
              return (
                <Link
                  key={order.id}
                  to={`/seller/orders/${order.id}`}
                  className="block rounded-2xl border border-line bg-white p-3.5 shadow-soft transition hover:border-sage"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11.5px] font-semibold text-ink">{order.id}</p>
                      <p className="mt-0.5 text-[10px] text-muted">
                        {formatDate(order.createdAt, { day: 'numeric', month: 'short' })} · {order.customerName}
                      </p>
                    </div>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <div className="mt-3 flex items-center gap-2.5">
                    <SafeImage src={own[0]?.image} alt={own[0]?.name ?? 'Produk'} className="h-11 w-11 shrink-0 rounded-lg" />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-[11px] font-medium text-ink">
                        {own.map((item) => item.name).join(', ')}
                      </p>
                      <p className="mt-0.5 text-[9.5px] text-muted">
                        {own.reduce((sum, item) => sum + item.quantity, 0)} unit · {order.shipping.city}
                      </p>
                    </div>
                    <p className="shrink-0 text-[11.5px] font-semibold text-forest">
                      {formatIDR(sellerSubtotal(order, seller.id))}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5">
                    <PaymentStatusBadge status={order.payment.status} />
                    <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-forest">
                      Lihat detail <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        </>
      )}

      <div className="mt-5 rounded-2xl border border-line bg-sand-light/50 p-4 text-[10.5px] leading-relaxed text-muted">
        Sebagai penjual, kamu dapat melihat rincian pesanan dan menyiapkan produk. Perubahan status
        pesanan serta verifikasi pembayaran hanya dapat dilakukan admin agar tercatat dalam satu alur.
      </div>
    </div>
  )
}
