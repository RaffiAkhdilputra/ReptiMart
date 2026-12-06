import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BadgeCheck,
  CheckCircle2,
  Clock3,
  MapPin,
  Package,
  Search,
  ShoppingBag,
  Store,
  XCircle,
} from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { PageHeader } from '../../components/dashboard/PageHeader'
import { StatCard } from '../../components/dashboard/StatCard'
import { EmptyState } from '../../components/common/EmptyState'
import { Modal } from '../../components/common/Modal'
import { SellerStatusBadge } from '../../components/common/StatusBadge'
import { SafeImage } from '../../components/common/SafeImage'
import type { Seller, SellerStatus } from '../../types'
import { formatDate, formatDateTime } from '../../lib/format'

const tabs: { value: 'all' | SellerStatus; label: string }[] = [
  { value: 'pending', label: 'Menunggu' },
  { value: 'approved', label: 'Terverifikasi' },
  { value: 'rejected', label: 'Ditolak' },
  { value: 'all', label: 'Semua' },
]

export function AdminSellersPage() {
  const sellers = useAppStore((state) => state.sellers)
  const products = useAppStore((state) => state.products)
  const orders = useAppStore((state) => state.orders)
  const users = useAppStore((state) => state.users)
  const approveSeller = useAppStore((state) => state.approveSeller)
  const rejectSeller = useAppStore((state) => state.rejectSeller)
  const pushToast = useAppStore((state) => state.pushToast)

  const [tab, setTab] = useState<'all' | SellerStatus>('pending')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Seller | null>(null)
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')

  const counts = {
    pending: sellers.filter((seller) => seller.status === 'pending').length,
    approved: sellers.filter((seller) => seller.status === 'approved').length,
    rejected: sellers.filter((seller) => seller.status === 'rejected').length,
    all: sellers.length,
  }

  const filtered = useMemo(() => {
    return sellers
      .filter((seller) => {
        const matchesTab = tab === 'all' || seller.status === tab
        const haystack = `${seller.storeName} ${seller.ownerName} ${seller.email} ${seller.city}`.toLowerCase()
        return matchesTab && (!query.trim() || haystack.includes(query.toLowerCase()))
      })
      .sort((a, b) => {
        const order: Record<SellerStatus, number> = { pending: 0, rejected: 1, approved: 2 }
        return order[a.status] - order[b.status] || b.appliedAt.localeCompare(a.appliedAt)
      })
  }, [sellers, tab, query])

  function openReview(seller: Seller) {
    setSelected(seller)
    setRejecting(false)
    setReason('')
    setError('')
  }

  function closeReview() {
    setSelected(null)
    setRejecting(false)
    setReason('')
    setError('')
  }

  function handleApprove() {
    if (!selected) return
    const result = approveSeller(selected.id)
    if (!result.ok) {
      pushToast('error', 'Gagal menyetujui toko', result.error)
      return
    }
    pushToast('success', 'Toko terverifikasi', `${selected.storeName} sekarang dapat menayangkan produk.`)
    closeReview()
  }

  function handleReject() {
    if (!selected) return
    if (reason.trim().length < 10) {
      setError('Tulis alasan penolakan minimal 10 karakter agar penjual dapat memperbaiki.')
      return
    }
    const result = rejectSeller(selected.id, reason)
    if (!result.ok) {
      pushToast('error', 'Gagal menolak pengajuan', result.error)
      return
    }
    pushToast('info', 'Pengajuan ditolak', `${selected.storeName} menerima catatan perbaikan.`)
    closeReview()
  }

  const selectedProducts = selected ? products.filter((product) => product.sellerId === selected.id) : []
  const selectedOrders = selected
    ? orders.filter((order) => order.items.some((item) => item.sellerId === selected.id)).length
    : 0
  const selectedUser = selected ? users.find((user) => user.id === selected.userId) : undefined

  return (
    <div>
      <PageHeader
        title="Verifikasi penjual"
        description="Tinjau pengajuan toko sebelum produk mereka tayang di katalog publik."
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Menunggu" value={counts.pending} icon={Clock3} accent="sand" hint="Perlu ditinjau" />
        <StatCard label="Terverifikasi" value={counts.approved} icon={BadgeCheck} hint="Toko aktif" />
        <StatCard label="Ditolak" value={counts.rejected} icon={XCircle} accent="sage" hint="Dapat ajukan ulang" />
        <StatCard label="Total toko" value={counts.all} icon={Store} hint="Semua pengajuan" />
      </div>

      <div className="mt-5 flex flex-col gap-3 rounded-[18px] border border-line bg-white p-3.5 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setTab(item.value)}
              className={
                tab === item.value
                  ? 'rounded-full bg-forest px-3 py-1.5 text-[11px] font-semibold text-cream'
                  : 'rounded-full px-3 py-1.5 text-[11px] font-medium text-muted transition hover:bg-sage-pale hover:text-forest'
              }
            >
              {item.label} <span className="ml-1 opacity-60">{counts[item.value]}</span>
            </button>
          ))}
        </div>
        <div className="relative sm:w-[280px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari toko, pemilik, atau kota"
            className="input h-9 rounded-full pl-9 text-xs"
            aria-label="Cari penjual"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={<Store className="h-6 w-6" />}
            title={counts[tab] === 0 ? 'Tidak ada pengajuan di tab ini' : 'Toko tidak ditemukan'}
            message={
              counts[tab] === 0
                ? 'Saat ada penjual baru atau pengajuan ulang, daftarnya akan muncul di sini.'
                : 'Ubah kata kunci atau pilih tab status lainnya.'
            }
          />
        </div>
      ) : (
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {filtered.map((seller) => {
            const productCount = products.filter((product) => product.sellerId === seller.id).length
            const orderCount = orders.filter((order) =>
              order.items.some((item) => item.sellerId === seller.id),
            ).length
            return (
              <article key={seller.id} className="rounded-2xl border border-line bg-white p-4 shadow-soft">
                <div className="flex items-start gap-3">
                  {seller.logo ? (
                    <SafeImage src={seller.logo} alt={`Logo ${seller.storeName}`} className="h-14 w-14 shrink-0 rounded-xl" />
                  ) : (
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-sage-pale text-forest">
                      <Store className="h-6 w-6" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="truncate font-display text-base font-semibold text-ink">{seller.storeName}</h2>
                        <p className="truncate text-[10.5px] text-muted">{seller.ownerName}</p>
                      </div>
                      <SellerStatusBadge status={seller.status} />
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-[10px] text-muted">
                      <MapPin className="h-3 w-3" /> {seller.city} · diajukan {formatDate(seller.appliedAt)}
                    </p>
                  </div>
                </div>

                <p className="mt-3 line-clamp-2 text-[10.5px] leading-relaxed text-muted">{seller.description}</p>

                {seller.status === 'rejected' && seller.rejectionReason && (
                  <p className="mt-2 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-[10px] leading-relaxed text-red-700">
                    {seller.rejectionReason}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[9.5px] text-muted">
                  <span className="inline-flex items-center gap-1">
                    <Package className="h-3 w-3" /> {productCount} produk
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <ShoppingBag className="h-3 w-3" /> {orderCount} pesanan
                  </span>
                  {seller.verifiedAt && <span>Diverifikasi {formatDate(seller.verifiedAt)}</span>}
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                  <span className="text-[9.5px] text-muted">{seller.email}</span>
                  <button type="button" onClick={() => openReview(seller)} className="btn-secondary btn-sm">
                    Tinjau pengajuan
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={closeReview}
        title={selected?.storeName}
        description={selected ? `Pengajuan dari ${selected.ownerName} · ${selected.city}` : undefined}
        size="lg"
        footer={
          selected ? (
            rejecting ? (
              <>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setRejecting(false)
                    setError('')
                  }}
                >
                  Kembali
                </button>
                <button type="button" className="btn-danger" onClick={handleReject}>
                  <XCircle className="h-4 w-4" /> Tolak pengajuan
                </button>
              </>
            ) : (
              <>
                <button type="button" className="btn-secondary" onClick={closeReview}>
                  Tutup
                </button>
                {selected.status !== 'rejected' && (
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={() => {
                      setRejecting(true)
                      setError('')
                    }}
                  >
                    <XCircle className="h-4 w-4" /> Tolak
                  </button>
                )}
                {selected.status !== 'approved' && (
                  <button type="button" className="btn-primary" onClick={handleApprove}>
                    <BadgeCheck className="h-4 w-4" /> Setujui toko
                  </button>
                )}
              </>
            )
          ) : undefined
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-cream/60 p-3.5">
              {selected.logo ? (
                <SafeImage src={selected.logo} alt={`Logo ${selected.storeName}`} className="h-16 w-16 rounded-xl" />
              ) : (
                <span className="flex h-16 w-16 items-center justify-center rounded-xl bg-sage-pale text-forest">
                  <Store className="h-7 w-7" />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-semibold text-ink">{selected.storeName}</p>
                <p className="text-[11px] text-muted">{selected.email}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <SellerStatusBadge status={selected.status} />
                  {selectedUser && !selectedUser.active && (
                    <span className="rounded-full bg-red-50 px-2 py-1 text-[10px] font-semibold text-red-700">
                      Akun nonaktif
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-line p-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">Pemilik</p>
                <p className="mt-1 text-[12px] font-semibold text-ink">{selected.ownerName}</p>
                <p className="mt-0.5 text-[10.5px] text-muted">{selected.phone}</p>
                <p className="text-[10.5px] text-muted">{selected.city}</p>
              </div>
              <div className="rounded-xl border border-line p-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">Rekening</p>
                <p className="mt-1 text-[12px] font-semibold text-ink">{selected.bankName ?? '-'}</p>
                <p className="mt-0.5 text-[10.5px] text-muted">{selected.bankAccount ?? 'Belum diisi'}</p>
                <p className="text-[10.5px] text-muted">a.n. {selected.ownerName}</p>
              </div>
            </div>

            <div className="rounded-xl border border-line p-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">Tentang toko</p>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink/80">{selected.description}</p>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-sage-pale/50 p-2.5">
                <p className="font-display text-lg font-bold text-forest">{selectedProducts.length}</p>
                <p className="text-[9.5px] text-muted">Produk</p>
              </div>
              <div className="rounded-xl bg-sage-pale/50 p-2.5">
                <p className="font-display text-lg font-bold text-forest">{selectedOrders}</p>
                <p className="text-[9.5px] text-muted">Pesanan</p>
              </div>
              <div className="rounded-xl bg-sage-pale/50 p-2.5">
                <p className="font-display text-lg font-bold text-forest">
                  {selectedProducts.filter((product) => product.status === 'active').length}
                </p>
                <p className="text-[9.5px] text-muted">Produk aktif</p>
              </div>
            </div>

            <div className="rounded-xl border border-line bg-cream/50 p-3.5 text-[10.5px] text-muted">
              <div className="flex justify-between gap-2">
                <span>Tanggal pengajuan</span>
                <span className="text-ink">{formatDateTime(selected.appliedAt)}</span>
              </div>
              {selected.verifiedAt && (
                <div className="mt-1 flex justify-between gap-2">
                  <span>Tanggal verifikasi</span>
                  <span className="text-ink">{formatDateTime(selected.verifiedAt)}</span>
                </div>
              )}
              {selected.rejectionReason && (
                <div className="mt-2 rounded-lg border border-red-200 bg-red-50 p-2 text-red-700">
                  Catatan penolakan: {selected.rejectionReason}
                </div>
              )}
            </div>

            {selected.status === 'approved' && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <p className="text-[10.5px] leading-relaxed text-emerald-800">
                  Toko ini sudah terverifikasi dan produk aktifnya tampil di katalog publik.
                </p>
              </div>
            )}

            {rejecting && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3.5">
                <label htmlFor="seller-reject-reason" className="text-[11px] font-semibold text-red-800">
                  Alasan penolakan
                </label>
                <textarea
                  id="seller-reject-reason"
                  value={reason}
                  onChange={(event) => {
                    setReason(event.target.value)
                    setError('')
                  }}
                  rows={4}
                  placeholder="Contoh: Foto lokasi dan dokumen izin usaha belum jelas. Unggah ulang dokumen yang terbaca."
                  className="input mt-1.5 border-red-200 bg-white text-xs focus:border-red-400 focus:ring-red-100"
                />
                {error ? (
                  <p className="mt-1.5 text-[10.5px] font-medium text-red-600">{error}</p>
                ) : (
                  <p className="mt-1.5 text-[10px] leading-relaxed text-red-700/80">
                    Penjual akan melihat catatan ini dan dapat memperbarui profil lalu mengajukan ulang.
                  </p>
                )}
              </div>
            )}

            <p className="text-[10px] leading-relaxed text-muted">
              Pastikan data toko wajar dan lengkap. Setujui hanya jika identitas dan rekening dapat
              dipertanggungjawabkan. <Link to="/admin/users" className="font-semibold text-forest">Kelola akun pengguna</Link>.
            </p>
          </div>
        )}
      </Modal>
    </div>
  )
}
