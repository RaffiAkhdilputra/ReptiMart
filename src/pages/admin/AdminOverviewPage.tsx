import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  ClipboardList,
  Package,
  ReceiptText,
  ShoppingBag,
  Store,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { PageHeader } from '../../components/dashboard/PageHeader'
import { StatCard } from '../../components/dashboard/StatCard'
import {
  CategoryShareChart,
  ChartLegend,
  OrdersChart,
  RevenueChart,
} from '../../components/dashboard/Charts'
import { OrderStatusBadge, PaymentStatusBadge } from '../../components/common/StatusBadge'
import { SafeImage } from '../../components/common/SafeImage'
import {
  categoryRevenue,
  ordersSeries,
  revenueSeries,
  topProductsFromOrders,
} from '../../lib/analytics'
import { formatIDR } from '../../lib/format'

export function AdminOverviewPage() {
  const users = useAppStore((state) => state.users)
  const sellers = useAppStore((state) => state.sellers)
  const products = useAppStore((state) => state.products)
  const orders = useAppStore((state) => state.orders)
  const articles = useAppStore((state) => state.articles)
  const categories = useAppStore((state) => state.categories)

  const paidOrders = orders.filter(
    (order) => order.payment.status === 'paid' && order.status !== 'cancelled',
  )
  const revenue = paidOrders.reduce((sum, order) => sum + order.total, 0)
  const pendingPayments = orders.filter((order) => order.payment.status === 'awaiting_verification')
  const pendingSellers = sellers.filter((seller) => seller.status === 'pending')
  const activeSellers = sellers.filter((seller) => seller.status === 'approved')
  const activeUsers = users.filter((user) => user.active)
  const draftArticles = articles.filter((article) => !article.published)
  const revenueData = revenueSeries(orders)
  const ordersData = ordersSeries(orders)
  const categoryData = categoryRevenue(orders, products, categories)
  const topProducts = topProductsFromOrders(orders, undefined, 5)
  const recentOrders = [...orders]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 6)

  return (
    <div>
      <PageHeader
        title="Ringkasan admin"
        description="Pantau aktivitas marketplace, antrian verifikasi, dan performa penjualan."
        action={
          <>
            {pendingPayments.length > 0 && (
              <Link to="/admin/payments" className="btn-primary btn-sm">
                <ReceiptText className="h-3.5 w-3.5" /> Verifikasi {pendingPayments.length} pembayaran
              </Link>
            )}
            <Link to="/admin/reports" className="btn-secondary btn-sm">
              Buka laporan
            </Link>
          </>
        }
      />

      {(pendingPayments.length > 0 || pendingSellers.length > 0) && (
        <div className="mb-5 grid gap-3 sm:grid-cols-2">
          <Link
            to="/admin/payments"
            className="group flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 transition hover:border-amber-300"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-amber-700">
                <ReceiptText className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-amber-900">
                  {pendingPayments.length} pembayaran menunggu
                </p>
                <p className="mt-0.5 text-[10.5px] text-amber-800/80">
                  Periksa bukti transfer sebelum memproses pesanan.
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-amber-700 transition group-hover:translate-x-0.5" />
          </Link>
          <Link
            to="/admin/sellers"
            className="group flex items-center justify-between gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4 transition hover:border-sky-300"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-sky-700">
                <Store className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-sky-900">
                  {pendingSellers.length} pengajuan penjual
                </p>
                <p className="mt-0.5 text-[10.5px] text-sky-800/80">
                  Tinjau kelayakan toko sebelum produk tayang.
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-sky-700 transition group-hover:translate-x-0.5" />
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Pendapatan terverifikasi"
          value={formatIDR(revenue)}
          icon={Wallet}
          accent="sage"
          hint={`${paidOrders.length} pesanan lunas`}
        />
        <StatCard
          label="Total pesanan"
          value={orders.length}
          icon={ShoppingBag}
          hint={`${orders.filter((order) => order.status === 'completed').length} selesai`}
        />
        <StatCard
          label="Pengguna aktif"
          value={activeUsers.length}
          icon={Users}
          hint={`${users.length} akun terdaftar`}
        />
        <StatCard
          label="Penjual terverifikasi"
          value={activeSellers.length}
          icon={BadgeCheck}
          accent="sand"
          hint={`${pendingSellers.length} menunggu`}
        />
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-2">
        <div className="rounded-[20px] border border-line bg-white p-4 shadow-soft sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">Pendapatan 6 bulan</h2>
              <p className="mt-0.5 text-[11px] text-muted">Pesanan dengan pembayaran terverifikasi.</p>
            </div>
            <span className="rounded-full bg-sage-pale px-2.5 py-1 text-[10px] font-semibold text-forest">
              {formatIDR(revenueData.reduce((sum, entry) => sum + entry.revenue, 0))}
            </span>
          </div>
          <div className="mt-4">
            <RevenueChart data={revenueData} />
          </div>
        </div>
        <div className="rounded-[20px] border border-line bg-white p-4 shadow-soft sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">Volume pesanan</h2>
              <p className="mt-0.5 text-[11px] text-muted">Semua status pesanan yang masuk.</p>
            </div>
            <span className="rounded-full bg-sand-light px-2.5 py-1 text-[10px] font-semibold text-forest-deep">
              {ordersData.reduce((sum, entry) => sum + entry.orders, 0)} pesanan
            </span>
          </div>
          <div className="mt-4">
            <OrdersChart data={ordersData} />
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-[20px] border border-line bg-white p-4 shadow-soft sm:p-5">
          <h2 className="font-display text-lg font-semibold text-ink">Pendapatan per kategori</h2>
          <p className="mt-0.5 text-[11px] text-muted">Berdasarkan produk yang sudah dibayar.</p>
          <div className="mt-3">
            <CategoryShareChart data={categoryData} />
            <ChartLegend data={categoryData} />
          </div>
        </div>

        <div className="rounded-[20px] border border-line bg-white shadow-soft">
          <div className="flex items-center justify-between border-b border-line px-4 py-4 sm:px-5">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">Produk terlaris</h2>
              <p className="mt-0.5 text-[11px] text-muted">Berdasarkan unit terjual pada pesanan lunas.</p>
            </div>
            <Link to="/admin/reports" className="text-[11px] font-semibold text-forest">
              Laporan
            </Link>
          </div>
          {topProducts.length === 0 ? (
            <p className="px-5 py-10 text-center text-xs text-muted">Belum ada penjualan terverifikasi.</p>
          ) : (
            <div className="divide-y divide-line">
              {topProducts.map((product, index) => (
                <div key={product.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage-pale text-[10px] font-bold text-forest">
                    {index + 1}
                  </span>
                  <SafeImage src={product.image} alt={product.name} className="h-9 w-9 shrink-0 rounded-lg" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11.5px] font-medium text-ink">{product.name}</p>
                    <p className="text-[9.5px] text-muted">{product.quantity} unit terjual</p>
                  </div>
                  <p className="shrink-0 text-[11px] font-semibold text-forest">{formatIDR(product.revenue)}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 rounded-[20px] border border-line bg-white shadow-soft">
        <div className="flex items-center justify-between border-b border-line px-4 py-4 sm:px-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink">Pesanan terbaru</h2>
            <p className="mt-0.5 text-[11px] text-muted">Termasuk pesanan yang menunggu pembayaran.</p>
          </div>
          <Link to="/admin/orders" className="text-[11px] font-semibold text-forest">
            Kelola pesanan
          </Link>
        </div>
        <div className="divide-y divide-line">
          {recentOrders.map((order) => (
            <Link
              key={order.id}
              to={`/admin/orders/${order.id}`}
              className="flex flex-col gap-2 px-4 py-3.5 transition hover:bg-cream/60 sm:flex-row sm:items-center sm:justify-between sm:px-5"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="text-[11.5px] font-semibold text-ink">{order.id}</p>
                  <OrderStatusBadge status={order.status} />
                  <PaymentStatusBadge status={order.payment.status} />
                </div>
                <p className="mt-1 truncate text-[10.5px] text-muted">
                  {order.customerName} · {order.items.length} produk · {order.shipping.city}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <p className="text-[11.5px] font-semibold text-forest">{formatIDR(order.total)}</p>
                <ClipboardList className="h-4 w-4 text-muted" />
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Produk', value: products.length, to: '/shop', icon: Package, note: 'Semua status' },
          { label: 'Kategori', value: categories.length, to: '/admin/categories', icon: Store, note: 'Kategori aktif' },
          { label: 'Artikel draf', value: draftArticles.length, to: '/admin/articles', icon: BookOpen, note: `${articles.length} artikel total` },
          {
            label: 'Pengguna nonaktif',
            value: users.filter((user) => !user.active).length,
            to: '/admin/users',
            icon: TrendingUp,
            note: 'Perlu ditinjau',
          },
        ].map((item) => (
          <Link
            key={item.label}
            to={item.to}
            className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4 shadow-soft transition hover:border-sage"
          >
            <div className="flex items-center gap-2.5">
              <item.icon className="h-4 w-4 text-moss" />
              <div>
                <p className="text-[11px] font-semibold text-ink">{item.label}</p>
                <p className="text-[9.5px] text-muted">{item.note}</p>
              </div>
            </div>
            <p className="font-display text-xl font-bold text-forest">{item.value}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
