import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Edit3, Eye, EyeOff, Package, Plus, Search, Store, Trash2 } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { PageHeader } from '../../components/dashboard/PageHeader'
import { DataTable } from '../../components/dashboard/DataTable'
import type { Column } from '../../components/dashboard/DataTable'
import { ProductStatusBadge } from '../../components/common/StatusBadge'
import { EmptyState } from '../../components/common/EmptyState'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { SafeImage } from '../../components/common/SafeImage'
import type { Product, ProductStatus } from '../../types'
import { formatIDR } from '../../lib/format'

const statusFilters: { value: 'all' | ProductStatus; label: string }[] = [
  { value: 'all', label: 'Semua' },
  { value: 'active', label: 'Aktif' },
  { value: 'draft', label: 'Draf' },
  { value: 'archived', label: 'Diarsipkan' },
]

export function AdminProductsPage() {
  const products = useAppStore((state) => state.products)
  const categories = useAppStore((state) => state.categories)
  const sellers = useAppStore((state) => state.sellers)
  const updateProduct = useAppStore((state) => state.updateProduct)
  const deleteProduct = useAppStore((state) => state.deleteProduct)
  const pushToast = useAppStore((state) => state.pushToast)
  const navigate = useNavigate()

  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | ProductStatus>('all')
  const [sellerFilter, setSellerFilter] = useState<string>('all')
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null)

  const filtered = useMemo(() => {
    return products
      .filter((product) => {
        const matchesStatus = statusFilter === 'all' || product.status === statusFilter
        const matchesSeller = sellerFilter === 'all' || product.sellerId === sellerFilter
        const haystack = `${product.name} ${product.slug} ${product.sellerId}`.toLowerCase()
        return matchesStatus && matchesSeller && (!query.trim() || haystack.includes(query.toLowerCase()))
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }, [products, statusFilter, sellerFilter, query])

  const counts = {
    all: products.length,
    active: products.filter((product) => product.status === 'active').length,
    draft: products.filter((product) => product.status === 'draft').length,
    archived: products.filter((product) => product.status === 'archived').length,
  }

  function toggleStatus(product: Product) {
    const nextStatus = product.status === 'active' ? 'draft' : 'active'
    const result = updateProduct(product.id, { status: nextStatus })
    if (!result.ok) {
      pushToast('error', 'Gagal mengubah status', result.error)
      return
    }
    pushToast(
      'success',
      nextStatus === 'active' ? 'Produk dipublikasikan' : 'Produk disimpan sebagai draf',
      nextStatus === 'active'
        ? `${product.name} kini tampil di katalog publik.`
        : `${product.name} tidak lagi tampil di katalog.`,
    )
  }

  function confirmDelete() {
    if (!deleteTarget) return
    const result = deleteProduct(deleteTarget.id)
    if (result.ok) {
      pushToast('success', 'Produk dihapus', `${deleteTarget.name} sudah dihapus dari katalog.`)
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
      key: 'store',
      header: 'Toko',
      render: (product) => {
        const seller = sellers.find((candidate) => candidate.id === product.sellerId)
        return (
          <span className="text-[11px] text-muted">
            {seller?.storeName ?? '-'}
          </span>
        )
      },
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
            onClick={() => navigate(`/admin/products/${product.id}/edit`)}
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
        title="Semua produk"
        description="Kelola foto, harga, stok, dan status tayang produk di semua toko marketplace."
        action={
          <Link to="/admin/products/new" className="btn-primary btn-sm">
            <Plus className="h-3.5 w-3.5" /> Tambah produk
          </Link>
        }
      />

      <div className="mb-4 flex flex-col gap-3 rounded-[18px] border border-line bg-white p-3.5 shadow-soft lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {statusFilters.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={
                statusFilter === tab.value
                  ? 'rounded-full bg-forest px-3 py-1.5 text-[11px] font-semibold text-cream'
                  : 'rounded-full px-3 py-1.5 text-[11px] font-medium text-muted transition hover:bg-sage-pale hover:text-forest'
              }
            >
              {tab.label} <span className="ml-1 opacity-60">{counts[tab.value]}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
          <select
            value={sellerFilter}
            onChange={(event) => setSellerFilter(event.target.value)}
            className="input h-9 w-full rounded-full py-0 text-xs sm:w-[180px]"
            aria-label="Filter toko"
          >
            <option value="all">Semua toko</option>
            {sellers.map((seller) => (
              <option key={seller.id} value={seller.id}>
                {seller.storeName}
              </option>
            ))}
          </select>
          <div className="relative sm:w-[240px]">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari produk"
              className="input h-9 rounded-full pl-9 text-xs"
              aria-label="Cari produk"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title={products.length === 0 ? 'Belum ada produk' : 'Produk tidak ditemukan'}
          message={
            products.length === 0
              ? 'Tambahkan produk pertama dengan foto yang jelas, harga, stok, dan detail sesuai kategori.'
              : 'Ubah kata kunci, status, atau filter toko untuk melihat produk.'
          }
          action={
            products.length === 0 ? (
              <Link to="/admin/products/new" className="btn-primary">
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
                    <p className="mt-1 flex items-center gap-1 text-[10px] text-muted">
                      <Store className="h-3 w-3" />
                      {sellers.find((seller) => seller.id === product.sellerId)?.storeName ?? '-'}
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
                      to={`/admin/products/${product.id}/edit`}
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

      <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-line bg-white/60 p-4 text-[10.5px] leading-relaxed text-muted">
        <Store className="mt-0.5 h-3.5 w-3.5 shrink-0 text-moss" />
        Produk berstatus draf tidak tampil di katalog. Produk aktif hanya terlihat publik jika tokonya
        sudah terverifikasi di halaman Toko &amp; Verifikasi.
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