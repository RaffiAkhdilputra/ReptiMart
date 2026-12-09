import { useState } from 'react'
import {
  BarChart3,
  Download,
  Package,
  ShoppingBag,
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
import { EmptyState } from '../../components/common/EmptyState'
import { SellerStatusBadge } from '../../components/common/StatusBadge'
import {
  categoryRevenue,
  ordersSeries,
  revenueSeries,
  sellerSubtotal,
  topProductsFromOrders,
} from '../../lib/analytics'
import { csvDownload, formatDate, formatIDR } from '../../lib/format'
import { orderStatusLabels, paymentMethodLabels, sellerStatusLabels } from '../../lib/constants'

export function AdminReportsPage() {
  const orders = useAppStore((state) => state.orders)
  const products = useAppStore((state) => state.products)
  const sellers = useAppStore((state) => state.sellers)
  const users = useAppStore((state) => state.users)
  const categories = useAppStore((state) => state.categories)

  const [months, setMonths] = useState(6)

  const paidOrders = orders.filter(
    (order) => order.payment.status === 'paid' && order.status !== 'cancelled',
  )
  const revenue = paidOrders.reduce((sum, order) => sum + order.total, 0)
  const averageOrder = paidOrders.length > 0 ? Math.round(revenue / paidOrders.length) : 0
  const nonCancelled = orders.filter((order) => order.status !== 'cancelled')
  const completionRate =
    nonCancelled.length > 0
      ? Math.round((nonCancelled.filter((order) => order.status === 'completed').length / nonCancelled.length) * 100)
      : 0
  const revenueData = revenueSeries(orders, undefined, months)
  const ordersData = ordersSeries(orders, undefined, months)
  const categoryData = categoryRevenue(orders, products, categories)
  const topProducts = topProductsFromOrders(orders, undefined, 6)

  const sellerPerformance = sellers
    .map((seller) => {
      const sellerPaid = paidOrders.filter((order) =>
        order.items.some((item) => item.sellerId === seller.id),
      )
      const sellerOrders = orders.filter((order) =>
        order.items.some((item) => item.sellerId === seller.id),
      )
      const sellerRevenue = sellerPaid.reduce((sum, order) => sum + sellerSubtotal(order, seller.id), 0)
      const units = sellerPaid.reduce(
        (sum, order) =>
          sum +
          order.items
            .filter((item) => item.sellerId === seller.id)
            .reduce((itemSum, item) => itemSum + item.quantity, 0),
        0,
      )
      return {
        id: seller.id,
        storeName: seller.storeName,
        city: seller.city,
        status: seller.status,
        products: products.filter((product) => product.sellerId === seller.id).length,
        orderCount: sellerOrders.length,
        paidCount: sellerPaid.length,
        units,
        revenue: sellerRevenue,
      }
    })
    .sort((a, b) => b.revenue - a.revenue)

  const totalSellerRevenue = sellerPerformance.reduce((sum, seller) => sum + seller.revenue, 0)

  function exportOrders() {
    csvDownload('reptimart-pesanan.csv', [
      ['ID', 'Tanggal', 'Pembeli', 'Status pesanan', 'Status pembayaran', 'Metode', 'Total', 'Kota'],
      ...orders.map((order) => [
        order.id,
        formatDate(order.createdAt),
        order.customerName,
        orderStatusLabels[order.status],
        order.payment.status,
        paymentMethodLabels[order.payment.method],
        order.total,
        order.shipping.city,
      ]),
    ])
  }

  function exportSellers() {
    csvDownload('reptimart-performa-penjual.csv', [
      ['Toko', 'Pemilik', 'Kota', 'Status', 'Produk', 'Pesanan', 'Pesanan lunas', 'Unit terjual', 'Pendapatan'],
      ...sellerPerformance.map((seller) => [
        seller.storeName,
        sellers.find((item) => item.id === seller.id)?.ownerName ?? '',
        seller.city,
        sellerStatusLabels[seller.status],
        seller.products,
        seller.orderCount,
        seller.paidCount,
        seller.units,
        seller.revenue,
      ]),
    ])
  }

  function exportCategories() {
    csvDownload('reptimart-kategori.csv', [
      ['Kategori', 'Pendapatan'],
      ...categoryData.map((entry) => [entry.name, entry.value]),
    ])
  }

  return (
    <div>
      <PageHeader
        title="Laporan"
        description="Analisis penjualan, kategori, dan performa penjual. Ekspor CSV untuk kebutuhan demo."
        action={
          <>
            <button type="button" onClick={exportOrders} className="btn-primary btn-sm">
              <Download className="h-3.5 w-3.5" /> Ekspor pesanan
            </button>
            <button type="button" onClick={exportSellers} className="btn-secondary btn-sm">
              <Download className="h-3.5 w-3.5" /> Performa penjual
            </button>
          </>
        }
      />

      <div className="mb-4 flex items-center justify-between gap-3 rounded-[18px] border border-line bg-white p-3.5 shadow-soft">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-moss" />
          <p className="text-[11.5px] font-semibold text-ink">Periode grafik</p>
        </div>
        <div className="flex gap-1.5">
          {[6, 12].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setMonths(value)}
              className={
                months === value
                  ? 'rounded-full bg-forest px-3 py-1.5 text-[10.5px] font-semibold text-cream'
                  : 'rounded-full px-3 py-1.5 text-[10.5px] font-medium text-muted transition hover:bg-sage-pale hover:text-forest'
              }
            >
              {value} bulan
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Pendapatan"
          value={formatIDR(revenue)}
          icon={Wallet}
          accent="sage"
          hint={`${paidOrders.length} pesanan lunas`}
        />
        <StatCard label="Rata-rata pesanan" value={formatIDR(averageOrder)} icon={TrendingUp} hint="Per pesanan lunas" />
        <StatCard label="Penyelesaian" value={`${completionRate}%`} icon={Package} accent="sand" hint="Dari pesanan aktif" />
        <StatCard
          label="Pelanggan"
          value={users.filter((user) => user.role === 'customer').length}
          icon={Users}
          hint={`${users.filter((user) => user.role === 'customer' && user.active).length} aktif`}
        />
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-2">
        <div className="rounded-[20px] border border-line bg-white p-4 shadow-soft sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">Pendapatan {months} bulan</h2>
              <p className="mt-0.5 text-[11px] text-muted">Pembayaran terverifikasi, tanpa pesanan batal.</p>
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
              <p className="mt-0.5 text-[11px] text-muted">Semua pesanan yang masuk pada periode.</p>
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

      <div className="mt-5 grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-[20px] border border-line bg-white p-4 shadow-soft sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">Pendapatan kategori</h2>
              <p className="mt-0.5 text-[11px] text-muted">Kontribusi tiap kategori pada pesanan lunas.</p>
            </div>
            <button type="button" onClick={exportCategories} className="text-[10.5px] font-semibold text-forest">
              CSV
            </button>
          </div>
          <div className="mt-3">
            <CategoryShareChart data={categoryData} />
            <ChartLegend data={categoryData} />
          </div>
          {categoryData.length === 0 && (
            <p className="text-center text-[10.5px] text-muted">Belum ada pendapatan per kategori.</p>
          )}
        </div>

        <div className="overflow-hidden rounded-[20px] border border-line bg-white shadow-soft">
          <div className="flex items-center justify-between border-b border-line px-4 py-4 sm:px-5">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">Produk terlaris</h2>
              <p className="mt-0.5 text-[11px] text-muted">Berdasarkan unit terjual pada pesanan lunas.</p>
            </div>
            <ShoppingBag className="h-4 w-4 text-muted" />
          </div>
          {topProducts.length === 0 ? (
            <p className="px-5 py-10 text-center text-xs text-muted">Belum ada penjualan terverifikasi.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="table-base min-w-[420px]">
                <thead>
                  <tr>
                    <th>Produk</th>
                    <th>Unit</th>
                    <th>Pendapatan</th>
                  </tr>
                </thead>
                <tbody>
                  {topProducts.map((product, index) => (
                    <tr key={product.id}>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage-pale text-[10px] font-bold text-forest">
                            {index + 1}
                          </span>
                          <span className="line-clamp-1 text-[11px] font-medium text-ink">{product.name}</span>
                        </div>
                      </td>
                      <td className="text-[11px] text-muted">{product.quantity}</td>
                      <td className="text-[11px] font-semibold text-forest">{formatIDR(product.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 overflow-hidden rounded-[20px] border border-line bg-white shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-4 sm:px-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink">Performa penjual</h2>
            <p className="mt-0.5 text-[11px] text-muted">Total pendapatan seller: {formatIDR(totalSellerRevenue)}.</p>
          </div>
          <button type="button" onClick={exportSellers} className="text-[10.5px] font-semibold text-forest">
            Unduh CSV
          </button>
        </div>
        {sellerPerformance.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Users className="h-6 w-6" />}
              title="Belum ada data penjual"
              message="Data performa akan muncul setelah ada toko dan pesanan di marketplace."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-base min-w-[720px]">
              <thead>
                <tr>
                  <th>Toko</th>
                  <th>Status</th>
                  <th>Produk</th>
                  <th>Pesanan</th>
                  <th>Lunas</th>
                  <th>Unit</th>
                  <th>Pendapatan</th>
                </tr>
              </thead>
              <tbody>
                {sellerPerformance.map((seller) => (
                  <tr key={seller.id}>
                    <td>
                      <p className="text-[11.5px] font-semibold text-ink">{seller.storeName}</p>
                      <p className="text-[9.5px] text-muted">{seller.city}</p>
                    </td>
                    <td>
                      <SellerStatusBadge status={seller.status} />
                    </td>
                    <td className="text-[11px] text-muted">{seller.products}</td>
                    <td className="text-[11px] text-muted">{seller.orderCount}</td>
                    <td className="text-[11px] text-muted">{seller.paidCount}</td>
                    <td className="text-[11px] text-muted">{seller.units}</td>
                    <td className="text-[11.5px] font-semibold text-forest">{formatIDR(seller.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="mt-4 text-[10px] leading-relaxed text-muted">
        Data laporan dihitung dari pesanan dengan pembayaran terverifikasi. Pesanan batal tidak dihitung
        sebagai pendapatan. CSV memakai pemisah koma dan dapat dibuka di spreadsheet.
      </p>
    </div>
  )
}
