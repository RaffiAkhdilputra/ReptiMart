import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  BadgeCheck,
  BarChart3,
  BookOpen,
  ClipboardList,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PlusCircle,
  ReceiptText,
  Users,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Logo } from '../common/Logo'
import { useCurrentUser } from '../../store/selectors'
import { useAppStore } from '../../store/useAppStore'
import { cn, initials } from '../../lib/format'

interface NavItem {
  label: string
  to: string
  icon: LucideIcon
  end?: boolean
  badge?: number
}

export function DashboardLayout() {
  const user = useCurrentUser()
  const logout = useAppStore((state) => state.logout)
  const pushToast = useAppStore((state) => state.pushToast)
  const sellers = useAppStore((state) => state.sellers)
  const orders = useAppStore((state) => state.orders)
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  if (!user) return null

  const userName = user.name
  const pendingSellers = sellers.filter((item) => item.status === 'pending').length
  const pendingPayments = orders.filter(
    (order) => order.payment.status === 'awaiting_verification',
  ).length

  const adminNav: NavItem[] = [
    { label: 'Ringkasan', to: '/admin', icon: LayoutDashboard, end: true },
    { label: 'Manajemen Pengguna', to: '/admin/users', icon: Users },
    { label: 'Toko & Verifikasi', to: '/admin/sellers', icon: BadgeCheck, badge: pendingSellers },
    { label: 'Semua Produk', to: '/admin/products', icon: Package },
    { label: 'Tambah Produk', to: '/admin/products/new', icon: PlusCircle },
    { label: 'Kategori Produk', to: '/admin/categories', icon: FolderTree },
    { label: 'Verifikasi Pembayaran', to: '/admin/payments', icon: ReceiptText, badge: pendingPayments },
    { label: 'Manajemen Pesanan', to: '/admin/orders', icon: ClipboardList },
    { label: 'Artikel Edukasi', to: '/admin/articles', icon: BookOpen },
    { label: 'Laporan', to: '/admin/reports', icon: BarChart3 },
  ]

  const nav = adminNav

  function handleLogout() {
    logout()
    pushToast('info', 'Kamu sudah keluar', 'Terima kasih sudah menggunakan ReptiMart.')
    navigate('/')
  }

  function navLinkClass({ isActive }: { isActive: boolean }) {
    return cn(
      'group flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium transition',
      isActive
        ? 'bg-sage-pale text-forest'
        : 'text-ink/65 hover:bg-white hover:text-forest',
    )
  }

  function renderSidebar() {
    return (
      <div className="flex h-full flex-col">
        <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-line px-5">
          <Logo />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="icon-btn h-8 w-8 lg:hidden"
            aria-label="Tutup menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-4 pb-2 pt-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-forest/5 px-2.5 py-1 text-[10.5px] font-semibold text-forest">
            <span className="h-1.5 w-1.5 rounded-full bg-sage" />
            Panel Admin
          </span>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2" aria-label="Navigasi dashboard">
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
              <item.icon className="h-4 w-4 shrink-0 opacity-80" />
              <span className="flex-1">{item.label}</span>
              {item.badge && item.badge > 0 ? (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-sand px-1 text-[10px] font-bold text-forest-deep">
                  {item.badge}
                </span>
              ) : null}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-line p-3">
          <div className="mb-2 flex items-center gap-3 rounded-xl bg-white px-3 py-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-forest text-[11px] font-bold text-cream">
              {initials(userName)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-ink">{userName}</p>
              <p className="truncate text-[10.5px] text-muted">Administrator</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <Link
              to="/"
              className="flex items-center justify-center gap-1.5 rounded-lg border border-line bg-white px-2 py-2 text-[11px] font-medium text-muted transition hover:text-forest"
            >
              <ExternalLink className="h-3 w-3" /> Lihat toko
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-red-100 bg-white px-2 py-2 text-[11px] font-medium text-red-600 transition hover:bg-red-50"
            >
              <LogOut className="h-3 w-3" /> Keluar
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F3F4EE]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] border-r border-line bg-cream lg:block">
        {renderSidebar()}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            aria-label="Tutup menu dashboard"
            className="absolute inset-0 bg-forest-deep/40 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full w-[86%] max-w-[290px] animate-scale-in border-r border-line bg-cream shadow-panel">
            {renderSidebar()}
          </div>
        </div>
      )}

      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-30 flex h-[60px] items-center gap-3 border-b border-line bg-cream/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="icon-btn h-9 w-9 lg:hidden"
            aria-label="Buka menu dashboard"
          >
            <Menu className="h-4.5 w-4.5" />
          </button>
          <div className="hidden items-center gap-1.5 text-[11px] text-muted sm:flex">
            <Link to="/" className="transition hover:text-forest">
              ReptiMart
            </Link>
            <span className="text-line">/</span>
            <span className="font-medium text-ink/70">Admin</span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-forest text-[10px] font-bold text-cream">
              {initials(userName)}
            </span>
            <span className="hidden text-xs font-semibold text-ink sm:block">{userName}</span>
          </div>
        </header>

        <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}