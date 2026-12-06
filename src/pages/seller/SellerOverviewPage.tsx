import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Boxes,
  CheckCircle2,
  Package,
  Plus,
  ShoppingBag,
  Store,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { useCurrentSeller } from '../../store/selectors'
import { useAppStore } from '../../store/useAppStore'
import { PageHeader } from '../../components/dashboard/PageHeader'
import { StatCard } from '../../components/dashboard/StatCard'
import { OrdersChart, RevenueChart } from '../../components/dashboard/Charts'
import { OrderStatusBadge, PaymentStatusBadge } from '../../components/common/StatusBadge'
import { EmptyState } from '../../components/common/EmptyState'
import { SafeImage } from '../../components/common/SafeImage'
import {
  ordersForSeller,
  ordersSeries,
  revenueSeries,
  sellerSubtotal,
  topProductsFromOrders,
} from '../../lib/analytics'
import { formatDate, formatIDR } from '../../lib/format'

export function SellerOverviewPage() {
  const seller = useCurrentSeller()
  const allOrders = useAppStore((state) => state.orders)
  const allProducts = useAppStore((state) => state.products)
  const categories = useAppStore((state) => state.categories)

  if (!seller) return null

  const products = allProducts.filter((product) => product.sellerId === seller.id)
  const orders = ordersForSeller(allOrders, seller.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const paidOrders = orders.filter((order) => order.payment.status === 'paid')
  const revenue = paidOrders.reduce((sum, order) => sum + sellerSubtotal(order, seller.id), 0)
  const activeProducts = products.filter((product) => product.status === 'active')
  const revenueData = revenueSeries(allOrders, seller.id)
  const ordersData = ordersSeries(allOrders, seller.id)
  const topProducts = topProductsFromOrders(allOrders, seller.id, 4)
  const recentOrders = orders.slice(0, 5)
  const lowStock = products.filter((product) => product.status === 'active' && product.stock <= 3)

  const availability = [
    { label: 'Aktif', count: products.filter((product) => product.status === 'active').length, tone: 'bg-forest' },
    { label: 'Draf', count: products.filter((product) => product.status === 'draft').length, tone: 'bg-sand-deep' },
    { label: 'Stok habis', count: products.filter((product) => product.stock <= 0).length, tone: 'bg-red-400' },
  ]
  const totalProducts = Math.max(products.length, 1)

  return (
    <div>
      <PageHeader
        title={seller.storeName}
        description="Ringkasan performa toko, pesanan terbaru, dan produk yang perlu perhatian."
        action={
          <>
            <Link to="/shop" className="btn-secondary btn-sm">
              <Store className="h-3.5 w-3.5" /> Lihat katalog
            </Link>
            {seller.status === 'approved' ? (
              <Link to="/seller/products/new" className="btn-primary btn-sm">
                <Plus className="h-3.5 w-3.5" /> Tambah produk
              </Link>
            ) : (
              <Link to="/seller/profile" className="btn-primary btn-sm">
                Lengkapi profil
              </Link>
            )}
          </>
        }
      />

      {seller.status !== 'approved' && (
        <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-semibold text-amber-900">
            {seller.status === 'pending'
              ? 'Toko kamu sedang ditinjau admin'
              : 'Pengajuan toko perlu diperbaiki'}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-amber-800/80">
            {seller.status === 'pending'
              ? 'Kamu bisa melihat dashboard dan melengkapi profil. Produk baru dapat dipublikasikan setelah toko disetujui.'
              : seller.rejectionReason ??
                'Perbarui data toko dan ajukan ulang verifikasi agar produk dapat tayang.'}
          </p>
          <Link to="/seller/profile" className="mt-2.5 inline-flex text-xs font-semibold text-amber-900 underline underline-offset-2">
            Buka profil toko
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total produk" value={products.length} icon={Package} hint={`${activeProducts.length} aktif`} />
        <StatCard label="Total pesanan" value={orders.length} icon={ShoppingBag} hint={`${paidOrders.length} pembayaran lunas`} />
        <StatCard
          label="Pendapatan"
          value={formatIDR(revenue)}
          icon={Wallet}
          accent="sage"
          hint="Dari pesanan terverifikasi"
        />
        <StatCard
          label="Terjual"
          value={products.reduce((sum, product) => sum + product.sold, 0)}
          icon={TrendingUp}
          accent="sand"
          hint="Total unit tercatat"
        />
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-2">
        <div className="rounded-[20px] border border-line bg-white p-4 shadow-soft sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">Pendapatan 6 bulan</h2>
              <p className="mt-0.5 text-[11px] text-muted">Hanya pesanan yang pembayarannya terverifikasi.</p>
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
              <h2 className="font-display text-lg font-semibold text-ink">Jumlah pesanan</h2>
              <p className="mt-0.5 text-[11px] text-muted">Termasuk semua status pesanan yang memuat produkmu.</p>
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

      <div className="mt-5 grid gap-4 xl:grid-cols-[1.45fr_0.55fr]">
        <div className="rounded-[20px] border border-line bg-white shadow-soft">
          <div className="flex items-center justify-between border-b border-line px-4 py-4 sm:px-5">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">Pesanan terbaru</h2>
              <p className="mt-0.5 text-[11px] text-muted">Pesanan yang memuat setidaknya satu produk tokomu.</p>
            </div>
            <Link to="/seller/orders" className="text-[11px] font-semibold text-forest">
              Lihat semua
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <div className="px-5 py-10 text-center text-xs text-muted">Belum ada pesanan masuk.</div>
          ) : (
            <div className="divide-y divide-line">
              {recentOrders.map((order) => (
                <Link
                  key={order.id}
                  to={`/seller/orders/${order.id}`}
                  className="flex flex-col gap-2 px-4 py-3.5 transition hover:bg-cream/60 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="text-[11.5px] font-semibold text-ink">{order.id}</p>
                      <PaymentStatusBadge status={order.payment.status} />
                    </div>
                    <p className="mt-1 truncate text-[10.5px] text-muted">
                      {order.customerName} · {order.items.filter((item) => item.sellerId === seller.id).map((item) => item.name).join(', ')}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <div className="text-right">
                      <p className="text-[11px] font-semibold text-forest">
                        {formatIDR(sellerSubtotal(order, seller.id))}
                      </p>
                      <p className="text-[9.5px] text-muted">{formatDate(order.createdAt, { day: 'numeric', month: 'short' })}</p>
                    </div>
                    <OrderStatusBadge status={order.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-[20px] border border-line bg-white p-4 shadow-soft sm:p-5">
            <h2 className="font-display text-lg font-semibold text-ink">Produk terlaris</h2>
            {topProducts.length === 0 ? (
              <p className="mt-4 text-[11px] leading-relaxed text-muted">
                Belum ada penjualan terverifikasi. Produk terlaris akan muncul setelah pesanan dibayar.
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {topProducts.map((product, index) => (
                  <div key={product.id} className="flex items-center gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage-pale text-[10px] font-bold text-forest">
                      {index + 1}
                    </span>
                    <SafeImage src={product.image} alt={product.name} className="h-9 w-9 shrink-0 rounded-lg" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-medium text-ink">{product.name}</p>
                      <p className="text-[9.5px] text-muted">{product.quantity} terjual</p>
                    </div>
                    <p className="text-[10px] font-semibold text-forest">{formatIDR(product.revenue)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-[20px] border border-line bg-white p-4 shadow-soft sm:p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-ink">Ketersediaan</h2>
              <Link to="/seller/products" className="text-[10.5px] font-semibold text-forest">
                Kelola
              </Link>
            </div>
            <div className="mt-3 space-y-3">
              {availability.map((entry) => (
                <div key={entry.label}>
                  <div className="flex items-center justify-between text-[10.5px]">
                    <span className="text-muted">{entry.label}</span>
                    <span className="font-semibold text-ink">{entry.count}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-cream">
                    <div
                      className={`h-full rounded-full ${entry.tone}`}
                      style={{ width: `${Math.round((entry.count / totalProducts) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[20px] border border-line bg-white p-4 shadow-soft sm:p-5">
            <div className="flex items-center gap-2">
              <Boxes className="h-4 w-4 text-moss" />
              <h2 className="font-display text-base font-semibold text-ink">Perlu perhatian</h2>
            </div>
            {lowStock.length === 0 ? (
              <p className="mt-2.5 text-[10.5px] leading-relaxed text-muted">
                Semua produk aktif memiliki stok yang cukup.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {lowStock.slice(0, 3).map((product) => (
                  <Link
                    key={product.id}
                    to={`/seller/products/${product.id}/edit`}
                    className="flex items-center justify-between gap-2 rounded-lg bg-cream/70 px-2.5 py-2"
                  >
                    <span className="min-w-0 truncate text-[10.5px] text-ink">{product.name}</span>
                    <span className="shrink-0 text-[9.5px] font-semibold text-amber-700">Stok {product.stock}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {products.length === 0 && seller.status === 'approved' && (
        <div className="mt-5">
          <EmptyState
            icon={<Package className="h-6 w-6" />}
            title="Toko siap menerima produk pertama"
            message="Tambahkan produk dengan foto, harga, dan stok. Produk aktif akan langsung tampil di katalog publik."
            action={
              <Link to="/seller/products/new" className="btn-primary">
                Tambah produk pertama <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />
        </div>
      )}

      {lowStock.length > 0 && (
        <p className="mt-4 flex items-center gap-1.5 text-[10.5px] text-muted">
          <CheckCircle2 className="h-3.5 w-3.5 text-moss" /> {lowStock.length} produk aktif memiliki stok 3 unit atau kurang.
        </p>
      )}
      <div className="mt-2 text-[10px] text-muted">
        Kategori tersedia: {categories.map((category) => category.name).join(', ')}.
      </div>
    </div>
  )
}
