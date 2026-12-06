import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingBag,
  Store,
  UserRound,
  X,
} from 'lucide-react'
import { Logo } from '../common/Logo'
import { Modal } from '../common/Modal'
import { useCurrentUser } from '../../store/selectors'
import { useAppStore } from '../../store/useAppStore'
import { dashboardPath, popularSearches, roleLabels } from '../../lib/constants'
import { cn, initials } from '../../lib/format'

const navItems = [
  { label: 'Beranda', to: '/', match: '/' },
  { label: 'Katalog', to: '/shop', match: '/shop' },
  { label: 'Reptil', to: '/reptiles', match: '/reptiles' },
  { label: 'Pakan & Peralatan', to: '/shop?grup=supplies', match: 'supplies' },
  { label: 'Panduan Perawatan', to: '/care', match: '/care' },
]

export function Navbar() {
  const location = useLocation()
  const navigate = useNavigate()
  const user = useCurrentUser()
  const cart = useAppStore((state) => state.cart)
  const logout = useAppStore((state) => state.logout)
  const pushToast = useAppStore((state) => state.pushToast)

  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [query, setQuery] = useState('')
  const accountRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const params = new URLSearchParams(location.search)
  const isSupplies = location.pathname === '/shop' && params.get('grup') === 'supplies'

  useEffect(() => {
    setMobileOpen(false)
    setAccountOpen(false)
    setSearchOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    if (!accountOpen) return
    const onDown = (event: MouseEvent) => {
      if (!accountRef.current?.contains(event.target as Node)) setAccountOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [accountOpen])

  useEffect(() => {
    if (!mobileOpen) return
    const original = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = original
    }
  }, [mobileOpen])

  function isActive(item: (typeof navItems)[number]) {
    if (item.match === 'supplies') return isSupplies
    if (item.match === '/shop') return location.pathname.startsWith('/shop') && !isSupplies
    if (item.match === '/') return location.pathname === '/'
    return location.pathname.startsWith(item.match)
  }

  function submitSearch(value: string) {
    const trimmed = value.trim()
    setSearchOpen(false)
    setMobileOpen(false)
    navigate(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : '/shop')
  }

  function handleLogout() {
    logout()
    setMobileOpen(false)
    setAccountOpen(false)
    pushToast('info', 'Kamu sudah keluar', 'Sampai jumpa lagi di ReptiMart.')
    navigate('/')
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line/70 bg-cream/90 backdrop-blur-xl">
        <div className="container-page flex h-[68px] items-center gap-3">
          <Logo />

          <nav className="ml-3 hidden items-center gap-0.5 lg:flex" aria-label="Navigasi utama">
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className={cn('nav-link whitespace-nowrap', isActive(item) && 'nav-link-active')}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="icon-btn"
              aria-label="Cari produk"
            >
              <Search className="h-4.5 w-4.5" />
            </button>

            <Link
              to="/cart"
              className="icon-btn relative"
              aria-label={`Keranjang belanja, ${cartCount} item`}
            >
              <ShoppingBag className="h-4.5 w-4.5" />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-forest px-1 text-[10px] font-bold text-cream">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="relative hidden sm:block" ref={accountRef}>
                <button
                  type="button"
                  onClick={() => setAccountOpen((open) => !open)}
                  className="flex items-center gap-2 rounded-full border border-line bg-white py-1 pl-1 pr-2.5 transition hover:border-sage"
                  aria-expanded={accountOpen}
                  aria-haspopup="menu"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-forest text-[11px] font-bold text-cream">
                    {initials(user.name)}
                  </span>
                  <span className="max-w-[84px] truncate text-xs font-semibold text-ink">
                    {user.name.split(' ')[0]}
                  </span>
                  <ChevronDown className={cn('h-3.5 w-3.5 text-muted transition', accountOpen && 'rotate-180')} />
                </button>
                {accountOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full mt-2 w-64 overflow-hidden rounded-2xl border border-line bg-white p-1.5 shadow-lift animate-scale-in"
                  >
                    <div className="border-b border-line px-3 py-3">
                      <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                      <p className="mt-0.5 truncate text-[11px] text-muted">
                        {user.email} · {roleLabels[user.role]}
                      </p>
                    </div>
                    <div className="py-1.5">
                      {user.role === 'customer' && (
                        <>
                          <Link
                            to="/orders"
                            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-ink transition hover:bg-sage-pale"
                          >
                            <Package className="h-4 w-4 text-moss" /> Pesanan saya
                          </Link>
                          <Link
                            to="/profile"
                            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-ink transition hover:bg-sage-pale"
                          >
                            <UserRound className="h-4 w-4 text-moss" /> Profil saya
                          </Link>
                        </>
                      )}
                      {user.role === 'seller' && (
                        <>
                          <Link
                            to="/seller"
                            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-ink transition hover:bg-sage-pale"
                          >
                            <LayoutDashboard className="h-4 w-4 text-moss" /> Dashboard penjual
                          </Link>
                          <Link
                            to="/seller/products"
                            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-ink transition hover:bg-sage-pale"
                          >
                            <Store className="h-4 w-4 text-moss" /> Produk toko
                          </Link>
                        </>
                      )}
                      {user.role === 'admin' && (
                        <>
                          <Link
                            to="/admin"
                            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-ink transition hover:bg-sage-pale"
                          >
                            <LayoutDashboard className="h-4 w-4 text-moss" /> Dashboard admin
                          </Link>
                          <Link
                            to="/admin/sellers"
                            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-ink transition hover:bg-sage-pale"
                          >
                            <UserRound className="h-4 w-4 text-moss" /> Verifikasi penjual
                          </Link>
                        </>
                      )}
                    </div>
                    <div className="border-t border-line pt-1.5">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-red-600 transition hover:bg-red-50"
                      >
                        <LogOut className="h-4 w-4" /> Keluar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link to="/login" className="btn-ghost px-3 text-[13px]">
                  Masuk
                </Link>
                <Link to="/register" className="btn-primary btn-sm">
                  Daftar
                </Link>
              </div>
            )}

            {user && (
              <Link
                to={dashboardPath(user.role)}
                className="hidden items-center gap-1.5 rounded-full border border-line bg-white px-3 py-2 text-[11px] font-semibold text-forest transition hover:border-sage md:flex"
              >
                <LayoutDashboard className="h-3.5 w-3.5" /> Dashboard
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="icon-btn lg:hidden"
              aria-label="Buka menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <Modal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Cari di ReptiMart"
        description="Temukan reptil, pakan, kandang, atau perlengkapan dari seller terverifikasi."
        size="md"
      >
        <form
          onSubmit={(event) => {
            event.preventDefault()
            submitSearch(query)
          }}
          className="flex flex-col gap-2 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              ref={searchInputRef}
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Contoh: leopard gecko, dubia, terrarium..."
              className="input pl-10"
              aria-label="Kata kunci pencarian"
            />
          </div>
          <button type="submit" className="btn-primary shrink-0">
            Cari produk
          </button>
        </form>
        <div className="mt-5">
          <p className="text-xs font-semibold text-muted">Pencarian populer</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {popularSearches.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => submitSearch(term)}
                className="chip hover:bg-sage-pale"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      </Modal>

      {mobileOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            aria-label="Tutup menu"
            className="absolute inset-0 bg-forest-deep/45 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute right-0 top-0 flex h-full w-[86%] max-w-sm flex-col bg-cream shadow-panel animate-scale-in">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <Logo />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="icon-btn h-9 w-9"
                aria-label="Tutup menu"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(true)
                  setMobileOpen(false)
                }}
                className="mb-5 flex w-full items-center gap-2.5 rounded-xl border border-line bg-white px-4 py-3 text-left text-sm text-muted"
              >
                <Search className="h-4 w-4" /> Cari reptil atau perlengkapan...
              </button>
              <nav className="space-y-1" aria-label="Navigasi seluler">
                {navItems.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'flex items-center justify-between rounded-xl px-3.5 py-3 text-[15px] font-medium text-ink transition hover:bg-sage-pale',
                      isActive(item) && 'bg-sage-pale text-forest',
                    )}
                  >
                    {item.label}
                    <span className="h-1.5 w-1.5 rounded-full bg-sage" />
                  </Link>
                ))}
              </nav>

              <div className="mt-6 border-t border-line pt-5">
                {user ? (
                  <>
                    <div className="mb-3 flex items-center gap-3 rounded-xl bg-white p-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-forest text-xs font-bold text-cream">
                        {initials(user.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                        <p className="text-[11px] text-muted">{roleLabels[user.role]}</p>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Link to={dashboardPath(user.role)} onClick={() => setMobileOpen(false)} className="btn-secondary w-full">
                        <LayoutDashboard className="h-4 w-4" /> Buka dashboard
                      </Link>
                      {user.role === 'customer' && (
                        <>
                          <Link to="/orders" onClick={() => setMobileOpen(false)} className="btn-ghost w-full justify-start">
                            <Package className="h-4 w-4" /> Pesanan saya
                          </Link>
                          <Link to="/profile" onClick={() => setMobileOpen(false)} className="btn-ghost w-full justify-start">
                            <UserRound className="h-4 w-4" /> Profil saya
                          </Link>
                        </>
                      )}
                      <button type="button" onClick={handleLogout} className="btn-ghost w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700">
                        <LogOut className="h-4 w-4" /> Keluar
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="space-y-2">
                    <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-primary w-full">
                      Masuk
                    </Link>
                    <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-secondary w-full">
                      Daftar sebagai pembeli
                    </Link>
                    <Link to="/register/seller" onClick={() => setMobileOpen(false)} className="btn-ghost w-full">
                      <Store className="h-4 w-4" /> Buka toko sebagai penjual
                    </Link>
                  </div>
                )}
              </div>
            </div>
            <div className="border-t border-line px-5 py-4 text-[11px] text-muted">
              Butuh bantuan? <a href="mailto:halo@reptimart.id" className="font-semibold text-forest">halo@reptimart.id</a>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
