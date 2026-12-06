import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ClipboardList, PackageCheck, ReceiptText, Search, Truck, Wallet } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { PageHeader } from '../../components/dashboard/PageHeader'
import { StatCard } from '../../components/dashboard/StatCard'
import { DataTable } from '../../components/dashboard/DataTable'
import type { Column } from '../../components/dashboard/DataTable'
import { EmptyState } from '../../components/common/EmptyState'
import { OrderStatusBadge, PaymentStatusBadge } from '../../components/common/StatusBadge'
import { SafeImage } from '../../components/common/SafeImage'
import type { Order, OrderStatus, PaymentStatus } from '../../types'
import { formatDate, formatIDR } from '../../lib/format'
import { orderStatusLabels, paymentStatusLabels } from '../../lib/constants'

export function AdminOrdersPage() {
  const orders = useAppStore((state) => state.orders)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'all' | OrderStatus>('all')
  const [payment, setPayment] = useState<'all' | PaymentStatus>('all')

  const filtered = orders
    .filter((order) => {
      const matchesStatus = status === 'all' || order.status === status
      const matchesPayment = payment === 'all' || order.payment.status === payment
      const haystack = `${order.id} ${order.customerName} ${order.shipping.city} ${order.items
        .map((item) => item.name)
        .join(' ')}`.toLowerCase()
      return matchesStatus && matchesPayment && (!query.trim() || haystack.includes(query.toLowerCase()))
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  const paidRevenue = orders
    .filter((order) => order.payment.status === 'paid' && order.status !== 'cancelled')
    .reduce((sum, order) => sum + order.total, 0)
  const inProgress = orders.filter((order) => order.status === 'processing' || order.status === 'shipped').length
  const completed = orders.filter((order) => order.status === 'completed').length
  const awaiting = orders.filter(
    (order) => order.payment.status === 'awaiting_verification' || order.status === 'pending_payment',
  ).length

  const columns: Column<Order>[] = [
    {
      key: 'order',
      header: 'Pesanan',
      render: (order) => (
        <div className="min-w-[160px]">
          <Link to={`/admin/orders/${order.id}`} className="text-[11.5px] font-semibold text-ink hover:text-forest">
            {order.id}
          </Link>
          <p className="mt-0.5 text-[10px] text-muted">
            {formatDate(order.createdAt, { day: 'numeric', month: 'short', year: 'numeric' })}
          </p>
        </div>
      ),
    },
    {
      key: 'customer',
      header: 'Pembeli',
      render: (order) => (
        <div className="min-w-[130px]">
          <p className="text-[11.5px] font-medium text-ink">{order.customerName}</p>
          <p className="mt-0.5 text-[10px] text-muted">{order.shipping.city}</p>
        </div>
      ),
    },
    {
      key: 'items',
      header: 'Produk',
      render: (order) => (
        <div className="flex min-w-[200px] items-center gap-2.5">
          <div className="flex -space-x-2">
            {order.items.slice(0, 3).map((item) => (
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
              {order.items.map((item) => item.name).join(', ')}
            </p>
            <p className="text-[9.5px] text-muted">{order.items.reduce((sum, item) => sum + item.quantity, 0)} unit</p>
          </div>
        </div>
      ),
    },
    {
      key: 'total',
      header: 'Total',
      render: (order) => <span className="text-[11.5px] font-semibold text-forest">{formatIDR(order.total)}</span>,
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
          to={`/admin/orders/${order.id}`}
          className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-semibold text-forest"
        >
          Kelola <ArrowRight className="h-3 w-3" />
        </Link>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Manajemen pesanan"
        description="Pantau semua pesanan lintas penjual, verifikasi pembayaran, dan perbarui status pengiriman."
        action={
          <Link to="/admin/payments" className="btn-primary btn-sm">
            <ReceiptText className="h-3.5 w-3.5" /> Verifikasi pembayaran
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total pesanan" value={orders.length} icon={ClipboardList} hint={`${awaiting} perlu perhatian`} />
        <StatCard
          label="Pendapatan"
          value={formatIDR(paidRevenue)}
          icon={Wallet}
          accent="sage"
          hint="Pembayaran terverifikasi"
        />
        <StatCard label="Diproses / dikirim" value={inProgress} icon={Truck} accent="sand" hint="Sedang berjalan" />
        <StatCard label="Selesai" value={completed} icon={PackageCheck} hint="Pesanan final" />
      </div>

      <div className="mt-5 flex flex-col gap-3 rounded-[18px] border border-line bg-white p-3.5 shadow-soft lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-[320px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari nomor, pembeli, atau produk"
            className="input h-9 rounded-full pl-9 text-xs"
            aria-label="Cari pesanan"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as 'all' | OrderStatus)}
            className="input h-9 w-[175px] rounded-full py-0 text-xs"
            aria-label="Filter status pesanan"
          >
            <option value="all">Semua status pesanan</option>
            {(Object.keys(orderStatusLabels) as OrderStatus[]).map((key) => (
              <option key={key} value={key}>
                {orderStatusLabels[key]}
              </option>
            ))}
          </select>
          <select
            value={payment}
            onChange={(event) => setPayment(event.target.value as 'all' | PaymentStatus)}
            className="input h-9 w-[165px] rounded-full py-0 text-xs"
            aria-label="Filter status pembayaran"
          >
            <option value="all">Semua pembayaran</option>
            {(Object.keys(paymentStatusLabels) as PaymentStatus[]).map((key) => (
              <option key={key} value={key}>
                {paymentStatusLabels[key]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={<ClipboardList className="h-6 w-6" />}
            title={orders.length === 0 ? 'Belum ada pesanan' : 'Pesanan tidak ditemukan'}
            message={
              orders.length === 0
                ? 'Pesanan baru dari pembeli akan tampil di sini.'
                : 'Ubah kata kunci atau filter status untuk melihat pesanan lainnya.'
            }
          />
        </div>
      ) : (
        <>
          <div className="mt-4 hidden rounded-[18px] border border-line bg-white shadow-soft lg:block">
            <DataTable columns={columns} rows={filtered} />
          </div>

          <div className="mt-4 space-y-3 lg:hidden">
            {filtered.map((order) => (
              <Link
                key={order.id}
                to={`/admin/orders/${order.id}`}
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
                  <SafeImage src={order.items[0]?.image} alt={order.items[0]?.name ?? 'Produk'} className="h-11 w-11 shrink-0 rounded-lg" />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-[11px] font-medium text-ink">
                      {order.items.map((item) => item.name).join(', ')}
                    </p>
                    <p className="mt-0.5 text-[9.5px] text-muted">
                      {order.items.reduce((sum, item) => sum + item.quantity, 0)} unit · {order.shipping.city}
                    </p>
                  </div>
                  <p className="shrink-0 text-[11.5px] font-semibold text-forest">{formatIDR(order.total)}</p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5">
                  <PaymentStatusBadge status={order.payment.status} />
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-forest">
                    Kelola <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
