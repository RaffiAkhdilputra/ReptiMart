import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, ShieldCheck, UserCheck, UserX, Users } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { useCurrentUser } from '../../store/selectors'
import { PageHeader } from '../../components/dashboard/PageHeader'
import { StatCard } from '../../components/dashboard/StatCard'
import { DataTable } from '../../components/dashboard/DataTable'
import type { Column } from '../../components/dashboard/DataTable'
import { EmptyState } from '../../components/common/EmptyState'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { SellerStatusBadge } from '../../components/common/StatusBadge'
import type { Role, User } from '../../types'
import { formatDate, initials } from '../../lib/format'
import { roleLabels } from '../../lib/constants'

const roleFilters: { value: 'all' | Role; label: string }[] = [
  { value: 'all', label: 'Semua peran' },
  { value: 'customer', label: 'Pembeli' },
  { value: 'seller', label: 'Penjual' },
  { value: 'admin', label: 'Admin' },
]

export function AdminUsersPage() {
  const users = useAppStore((state) => state.users)
  const sellers = useAppStore((state) => state.sellers)
  const toggleUserActive = useAppStore((state) => state.toggleUserActive)
  const pushToast = useAppStore((state) => state.pushToast)
  const currentUser = useCurrentUser()
  const [query, setQuery] = useState('')
  const [role, setRole] = useState<'all' | Role>('all')
  const [status, setStatus] = useState<'all' | 'active' | 'inactive'>('all')
  const [target, setTarget] = useState<User | null>(null)

  const filtered = useMemo(() => {
    return users
      .filter((user) => {
        const matchesRole = role === 'all' || user.role === role
        const matchesStatus =
          status === 'all' || (status === 'active' ? user.active : !user.active)
        const haystack = `${user.name} ${user.email} ${user.phone} ${user.city ?? ''}`.toLowerCase()
        return matchesRole && matchesStatus && (!query.trim() || haystack.includes(query.toLowerCase()))
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }, [users, role, status, query])

  function confirmToggle() {
    if (!target) return
    const result = toggleUserActive(target.id)
    if (!result.ok) {
      pushToast('error', 'Gagal mengubah status akun', result.error)
      setTarget(null)
      return
    }
    pushToast(
      target.active ? 'info' : 'success',
      target.active ? 'Akun dinonaktifkan' : 'Akun diaktifkan',
      target.active
        ? `${target.name} tidak dapat masuk dan produknya disembunyikan dari katalog.`
        : `${target.name} dapat kembali masuk ke ReptiMart.`,
    )
    setTarget(null)
  }

  const columns: Column<User>[] = [
    {
      key: 'user',
      header: 'Pengguna',
      render: (user) => (
        <div className="flex min-w-[190px] items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-forest text-[10px] font-bold text-cream">
            {initials(user.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[12px] font-semibold text-ink">{user.name}</p>
            <p className="truncate text-[10px] text-muted">{user.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Peran',
      render: (user) => (
        <div className="space-y-1">
          <span className="inline-flex rounded-full bg-sage-pale px-2 py-0.5 text-[10px] font-semibold text-forest">
            {roleLabels[user.role]}
          </span>
          {user.role === 'seller' && user.sellerId && (
            <div>
              <SellerStatusBadge
                status={sellers.find((seller) => seller.id === user.sellerId)?.status ?? 'pending'}
              />
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Kontak',
      render: (user) => (
        <div className="min-w-[130px]">
          <p className="text-[10.5px] text-ink">{user.phone}</p>
          <p className="text-[9.5px] text-muted">{user.city ?? '-'}</p>
        </div>
      ),
    },
    {
      key: 'joined',
      header: 'Bergabung',
      render: (user) => <span className="text-[10.5px] text-muted">{formatDate(user.createdAt)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (user) => (
        <span
          className={
            user.active
              ? 'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700'
              : 'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-stone-200 bg-stone-100 px-2.5 py-1 text-[10px] font-semibold text-stone-600'
          }
        >
          <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
          {user.active ? 'Aktif' : 'Nonaktif'}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Aksi',
      render: (user) => {
        const isSelf = user.id === currentUser?.id
        return (
          <button
            type="button"
            disabled={isSelf}
            onClick={() => setTarget(user)}
            className={
              isSelf
                ? 'cursor-not-allowed whitespace-nowrap text-[10.5px] font-medium text-muted/50'
                : user.active
                  ? 'inline-flex items-center gap-1 whitespace-nowrap text-[10.5px] font-semibold text-red-600 transition hover:text-red-700'
                  : 'inline-flex items-center gap-1 whitespace-nowrap text-[10.5px] font-semibold text-forest transition hover:text-forest-deep'
            }
            title={isSelf ? 'Tidak dapat menonaktifkan akun sendiri' : undefined}
          >
            {user.active ? <UserX className="h-3 w-3" /> : <UserCheck className="h-3 w-3" />}
            {isSelf ? 'Akun kamu' : user.active ? 'Nonaktifkan' : 'Aktifkan'}
          </button>
        )
      },
    },
  ]

  return (
    <div>
      <PageHeader
        title="Manajemen pengguna"
        description="Kelola akun pembeli, penjual, dan admin. Akun nonaktif tidak dapat masuk ke platform."
        action={
          <Link to="/admin/sellers" className="btn-secondary btn-sm">
            <ShieldCheck className="h-3.5 w-3.5" /> Verifikasi penjual
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total akun" value={users.length} icon={Users} hint={`${users.filter((user) => user.active).length} aktif`} />
        <StatCard label="Pembeli" value={users.filter((user) => user.role === 'customer').length} icon={UserCheck} hint="Akun customer" />
        <StatCard label="Penjual" value={users.filter((user) => user.role === 'seller').length} icon={ShieldCheck} accent="sand" hint="Termasuk menunggu" />
        <StatCard
          label="Nonaktif"
          value={users.filter((user) => !user.active).length}
          icon={UserX}
          accent="sage"
          hint="Tidak dapat masuk"
        />
      </div>

      <div className="mt-5 flex flex-col gap-3 rounded-[18px] border border-line bg-white p-3.5 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-[320px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari nama, email, atau telepon"
            className="input h-9 rounded-full pl-9 text-xs"
            aria-label="Cari pengguna"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={role}
            onChange={(event) => setRole(event.target.value as 'all' | Role)}
            className="input h-9 w-[145px] rounded-full py-0 text-xs"
            aria-label="Filter peran"
          >
            {roleFilters.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <div className="flex gap-1.5">
            {[
              { value: 'all' as const, label: 'Semua' },
              { value: 'active' as const, label: 'Aktif' },
              { value: 'inactive' as const, label: 'Nonaktif' },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setStatus(option.value)}
                className={
                  status === option.value
                    ? 'rounded-full bg-forest px-3 py-1.5 text-[10.5px] font-semibold text-cream'
                    : 'rounded-full px-3 py-1.5 text-[10.5px] font-medium text-muted transition hover:bg-sage-pale hover:text-forest'
                }
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={<Users className="h-6 w-6" />}
            title="Pengguna tidak ditemukan"
            message="Ubah kata kunci atau filter peran dan status untuk menemukan akun lainnya."
          />
        </div>
      ) : (
        <>
          <div className="mt-4 hidden rounded-[18px] border border-line bg-white shadow-soft lg:block">
            <DataTable columns={columns} rows={filtered} />
          </div>

          <div className="mt-4 space-y-3 lg:hidden">
            {filtered.map((user) => (
              <article key={user.id} className="rounded-2xl border border-line bg-white p-3.5 shadow-soft">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest text-[11px] font-bold text-cream">
                    {initials(user.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-semibold text-ink">{user.name}</p>
                        <p className="truncate text-[10px] text-muted">{user.email}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-sage-pale px-2 py-0.5 text-[9.5px] font-semibold text-forest">
                        {roleLabels[user.role]}
                      </span>
                    </div>
                    <p className="mt-1 text-[10px] text-muted">
                      {user.phone} · {user.city ?? 'Kota belum diisi'}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={
                        user.active
                          ? 'inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[9.5px] font-semibold text-emerald-700'
                          : 'inline-flex items-center gap-1 rounded-full bg-stone-100 px-2 py-0.5 text-[9.5px] font-semibold text-stone-600'
                      }
                    >
                      {user.active ? 'Aktif' : 'Nonaktif'}
                    </span>
                    {user.role === 'seller' && user.sellerId && (
                      <SellerStatusBadge
                        status={sellers.find((seller) => seller.id === user.sellerId)?.status ?? 'pending'}
                      />
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={user.id === currentUser?.id}
                    onClick={() => setTarget(user)}
                    className={
                      user.id === currentUser?.id
                        ? 'text-[10px] font-medium text-muted/50'
                        : user.active
                          ? 'text-[10px] font-semibold text-red-600'
                          : 'text-[10px] font-semibold text-forest'
                    }
                  >
                    {user.id === currentUser?.id ? 'Akun kamu' : user.active ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title={target?.active ? 'Nonaktifkan akun ini?' : 'Aktifkan akun ini?'}
        message={
          target?.active
            ? `${target?.name} tidak akan bisa masuk. Jika penjual, produknya disembunyikan dari katalog publik.`
            : `${target?.name} akan dapat kembali masuk dan menggunakan ReptiMart sesuai perannya.`
        }
        confirmLabel={target?.active ? 'Nonaktifkan akun' : 'Aktifkan akun'}
        tone={target?.active ? 'danger' : 'primary'}
        onConfirm={confirmToggle}
      />
    </div>
  )
}
