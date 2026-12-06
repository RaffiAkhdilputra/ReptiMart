import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Edit3, Eye, EyeOff, Package, Plus, Search, Trash2 } from 'lucide-react'
import { useCurrentSeller } from '../../store/selectors'
import { useAppStore } from '../../store/useAppStore'
import { PageHeader } from '../../components/dashboard/PageHeader'
import { DataTable } from '../../components/dashboard/DataTable'
import type { Column } from '../../components/dashboard/DataTable'
import { ProductStatusBadge } from '../../components/common/StatusBadge'
import { EmptyState } from '../../components/common/EmptyState'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { SafeImage } from '../../components/common/SafeImage'
import type { Product } from '../../types'
import { formatIDR } from '../../lib/format'

export function SellerProductsPage() {
  const seller = useCurrentSeller()
  const products = useAppStore((state) => state.products)
  const categories = useAppStore((state) => state.categories)
  const updateProduct = useAppStore((state) => state.updateProduct)
  const deleteProduct = useAppStore((state) => state.deleteProduct)
  const pushToast = useAppStore((state) => state.pushToast)
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null)

  if (!seller) return null

  const myProducts = products
    .filter((product) => product.sellerId === seller.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  const filtered = myProducts.filter((product) => {
    const matchesQuery = !query.trim() || product.name.toLowerCase().includes(query.toLowerCase())
    const matchesStatus = statusFilter === 'all' || product.status === statusFilter
    return matchesQuery && matchesStatus
  })

  const counts = {
    all: myProducts.length,
    active: myProducts.filter((product) => product.status === 'active').length,
    draft: myProducts.filter((product) => product.status === 'draft').length,
  }

  function toggleStatus(product: Product) {
    if (product.status !== 'active' && seller?.status !== 'approved') {
      pushToast('error', 'Toko belum terverifikasi', 'Produk baru dapat dipublikasikan setelah admin menyetujui toko.')
      return
    }
    const next = product.status === 'active' ? 'draft' : 'active'
    const result = updateProduct(product.id, { status: next })
    if (result.ok) {
      pushToast('success', next === 'active' ? 'Produk dipublikasikan' : 'Produk disimpan sebagai draf', product.name)
    } else {
      pushToast('error', 'Gagal mengubah status', result.error)
    }
  }

  function confirmDelete() {
    if (!deleteTarget) return
    const result = deleteProduct(deleteTarget.id)
    if (result.ok) {
      pushToast('success', 'Produk dihapus', `${deleteTarget.name} sudah dihapus dari toko.`)
      setDeleteTarget(null)
    } else {
      pushToast('error', 'Gagal menghapus produk', result.error)
    }
  }

  const columns: Column<Product>[] = [
    {
      key: 'product',
      header: 'Produk',
      render: (product) => (
        <div className="flex min-w-[210px] items-center gap-3">
          <SafeImage src={product.images[0]} alt={product.name} className="h-11 w-11 shrink-0 rounded-lg" />
          <div className="min-w-0">
            <Link
              to={`/product/${product.slug}`}
              className="line-clamp-1 text-[12.5px] font-semibold text-ink transition hover:text-forest"
            >
              {product.name}
            </Link>
            <p className="mt-0.5 text-[10px] text-muted">{product.sold} terjual</p>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Kategori',
      render: (product) => (
        <span className="text-[11px] text-muted">
          {categories.find((category) => category.id === product.categoryId)?.name ?? '-'}
        </span>
      ),
    },
    {
      key: 'price',
      header: 'Harga',
      render: (product) => <span className="text-[11.5px] font-semibold text-ink">{formatIDR(product.price)}</span>,
    },
    {
      key: 'stock',
      header: 'Stok',
      render: (product) => (
        <span
          className={
            product.stock <= 0
              ? 'text-[11px] font-semibold text-red-600'
              : product.stock <= 3
                ? 'text-[11px] font-semibold text-amber-700'
                : 'text-[11px] text-ink'
          }
        >
          {product.stock}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (product) => <ProductStatusBadge status={product.status} />,
    },
    {
      key: 'actions',
      header: 'Aksi',
      render: (product) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => toggleStatus(product)}
            className="rounded-lg p-2 text-muted transition hover:bg-sage-pale hover:text-forest"
            aria-label={product.status === 'active' ? 'Simpan sebagai draf' : 'Publikasikan produk'}
            title={product.status === 'active' ? 'Jadikan draf' : 'Publikasikan'}
          >
            {product.status === 'active' ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => navigate(`/seller/products/${product.id}/edit`)}
            className="rounded-lg p-2 text-muted transition hover:bg-sage-pale hover:text-forest"
            aria-label="Ubah produk"
            title="Ubah produk"
          >
            <Edit3 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(product)}
            className="rounded-lg p-2 text-muted transition hover:bg-red-50 hover:text-red-600"
            aria-label="Hapus produk"
            title="Hapus produk"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Produk saya"
        description="Kelola foto, harga, stok, dan status tayang produk tokomu."
        action={
          seller.status === 'approved' ? (
            <Link to="/seller/products/new" className="btn-primary btn-sm">
              <Plus className="h-3.5 w-3.5" /> Tambah produk
            </Link>
          ) : (
            <Link to="/seller/profile" className="btn-secondary btn-sm">
              Lengkapi verifikasi toko
            </Link>
          )
        }
      />

      <div className="mb-4 flex flex-col gap-3 rounded-[18px] border border-line bg-white p-3.5 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {[
            { key: 'all', label: 'Semua', count: counts.all },
            { key: 'active', label: 'Aktif', count: counts.active },
            { key: 'draft', label: 'Draf', count: counts.draft },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={
                statusFilter === tab.key
                  ? 'rounded-full bg-forest px-3 py-1.5 text-[11px] font-semibold text-cream'
                  : 'rounded-full px-3 py-1.5 text-[11px] font-medium text-muted transition hover:bg-sage-pale hover:text-forest'
              }
            >
              {tab.label} <span className="ml-1 opacity-60">{tab.count}</span>
            </button>
          ))}
        </div>
        <div className="relative sm:w-[270px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari produk toko"
            className="input h-9 rounded-full pl-9 text-xs"
            aria-label="Cari produk toko"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title={myProducts.length === 0 ? 'Belum ada produk' : 'Produk tidak ditemukan'}
          message={
            myProducts.length === 0
              ? 'Tambahkan produk pertama dengan foto yang jelas, harga, stok, dan detail sesuai kategori.'
              : 'Ubah kata kunci atau pilih status lain untuk melihat produk.'
          }
          action={
            myProducts.length === 0 && seller.status === 'approved' ? (
              <Link to="/seller/products/new" className="btn-primary">
                <Plus className="h-4 w-4" /> Tambah produk
              </Link>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="hidden rounded-[18px] border border-line bg-white shadow-soft lg:block">
            <DataTable columns={columns} rows={filtered} />
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:hidden">
            {filtered.map((product) => (
              <article key={product.id} className="rounded-2xl border border-line bg-white p-3 shadow-soft">
                <div className="flex gap-3">
                  <SafeImage
                    src={product.images[0]}
                    alt={product.name}
                    className="h-16 w-16 shrink-0 rounded-xl"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="line-clamp-2 text-[12px] font-semibold text-ink">{product.name}</p>
                      <ProductStatusBadge status={product.status} />
                    </div>
                    <p className="mt-1 text-[10px] text-muted">
                      {categories.find((category) => category.id === product.categoryId)?.name}
                    </p>
                    <p className="mt-1 text-[12px] font-semibold text-forest">{formatIDR(product.price)}</p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5">
                  <span className="text-[10px] text-muted">Stok {product.stock}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => toggleStatus(product)}
                      className="rounded-lg p-2 text-muted transition hover:bg-sage-pale hover:text-forest"
                      aria-label="Ubah status tayang"
                    >
                      {product.status === 'active' ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                    <Link
                      to={`/seller/products/${product.id}/edit`}
                      className="rounded-lg p-2 text-muted transition hover:bg-sage-pale hover:text-forest"
                      aria-label="Ubah produk"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(product)}
                      className="rounded-lg p-2 text-muted transition hover:bg-red-50 hover:text-red-600"
                      aria-label="Hapus produk"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      <div className="mt-5 rounded-2xl border border-line bg-white/60 p-4 text-[10.5px] leading-relaxed text-muted">
        Produk berstatus draf tidak tampil di katalog. Produk aktif hanya terlihat publik jika toko sudah
        terverifikasi dan akun penjual masih aktif.
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Hapus produk ini?"
        message={`“${deleteTarget?.name}” akan dihapus dari toko dan keranjang pembeli. Tindakan ini tidak dapat dibatalkan.`}
        confirmLabel="Hapus produk"
        onConfirm={confirmDelete}
      />
    </div>
  )
}
