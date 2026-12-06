import { Link } from 'react-router-dom'
import { Facebook, Instagram, Mail, MapPin, Phone, Youtube } from 'lucide-react'
import { Logo } from '../common/Logo'

const exploreLinks = [
  { label: 'Semua produk', to: '/shop' },
  { label: 'Reptil hidup', to: '/shop?kategori=live-reptiles' },
  { label: 'Pakan & suplemen', to: '/shop?kategori=food' },
  { label: 'Kandang & habitat', to: '/shop?kategori=cages' },
  { label: 'Aksesori', to: '/shop?kategori=accessories' },
]

const careLinks = [
  { label: 'Panduan perawatan', to: '/care' },
  { label: 'Artikel pakan', to: '/care?kategori=Feeding' },
  { label: 'Artikel habitat', to: '/care?kategori=Habitat' },
  { label: 'Kesehatan reptil', to: '/care?kategori=Health' },
  { label: 'Handling', to: '/care?kategori=Handling' },
]

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-forest-deep text-cream/75">
      <div className="pointer-events-none absolute inset-0 scale-pattern-light" aria-hidden="true" />
      <div className="container-page relative py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr_1fr_1.15fr]">
          <div>
            <Logo light />
            <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-cream/60">
              Marketplace khusus reptil dengan seller terverifikasi, informasi produk yang jelas, dan
              panduan perawatan yang bisa diandalkan.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {[
                { label: 'Instagram', icon: Instagram, href: 'https://instagram.com' },
                { label: 'Facebook', icon: Facebook, href: 'https://facebook.com' },
                { label: 'YouTube', icon: Youtube, href: 'https://youtube.com' },
              ].map(({ label, icon: Icon, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-cream/70 transition hover:border-sage hover:text-cream"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-cream">Jelajah</h3>
            <ul className="mt-4 space-y-2.5">
              {exploreLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-[13px] text-cream/60 transition hover:text-cream">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-cream">Panduan</h3>
            <ul className="mt-4 space-y-2.5">
              {careLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-[13px] text-cream/60 transition hover:text-cream">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-cream">Bantuan</h3>
            <ul className="mt-4 space-y-3 text-[13px] text-cream/60">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
                <a href="mailto:halo@reptimart.id" className="transition hover:text-cream">
                  halo@reptimart.id
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
                <span>0811-2000-4411 (Senin–Sabtu, 09.00–17.00)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
                <span>Jl. Senopati No. 18, Jakarta Selatan</span>
              </li>
            </ul>
            <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-3.5">
              <p className="text-xs font-semibold text-cream">Punya toko reptil?</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-cream/55">
                Ajukan verifikasi toko dan mulai jualan setelah disetujui admin.
              </p>
              <Link to="/register/seller" className="mt-2.5 inline-flex text-xs font-semibold text-sage transition hover:text-cream">
                Daftar sebagai penjual
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-[11.5px] text-cream/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 ReptiMart. Marketplace reptil Indonesia. Demo produk untuk keperluan demonstrasi.</p>
          <div className="flex items-center gap-2">
            <span className="text-cream/35">Pembayaran</span>
            {['BCA', 'Mandiri', 'QRIS'].map((method) => (
              <span key={method} className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[10px] font-semibold text-cream/60">
                {method}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
