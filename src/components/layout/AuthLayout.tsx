import { Outlet } from 'react-router-dom'
import { Logo } from '../common/Logo'
import { photos } from '../../data/photos'
import { SafeImage } from '../common/SafeImage'
import { CheckCircle2, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-cream lg:grid lg:grid-cols-[1.02fr_0.98fr]">
      <aside className="relative m-3 hidden overflow-hidden rounded-[28px] lg:block">
        <SafeImage
          src={photos.leopardHero}
          alt="Leopard gecko beristirahat di atas kayu"
          className="absolute inset-0 h-full w-full"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-deep via-forest-deep/45 to-forest-deep/15" />
        <div className="relative z-10 flex h-full flex-col justify-between p-8 xl:p-10">
          <Logo light />
          <div className="max-w-md">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-medium text-cream backdrop-blur-sm">
              <ShieldCheck className="h-3.5 w-3.5 text-sage" />
              Seller terverifikasi, pengiriman reptil terkoordinasi
            </div>
            <h2 className="font-display text-[38px] font-semibold leading-[1.05] text-cream xl:text-[44px]">
              Reptil yang tepat, dari orang yang tepat.
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/65">
              Belanja dari breeder dan toko terverifikasi, lengkap dengan informasi morf dan panduan
              perawatan sebelum kamu membawa pulang.
            </p>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-xs text-cream/70">
              {['Seller melalui kurasi admin', 'Pembayaran diverifikasi', 'Artikel perawatan gratis'].map(
                (item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-sage" /> {item}
                  </span>
                ),
              )}
            </div>
          </div>
          <p className="text-[11px] text-cream/35">ReptiMart · Marketplace reptil Indonesia</p>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col px-5 py-6 sm:px-8 lg:px-10">
        <div className="flex items-center justify-between lg:justify-end">
          <div className="lg:hidden">
            <Logo />
          </div>
          <Link to="/" className="text-xs font-semibold text-muted transition hover:text-forest">
            Kembali ke beranda
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center py-8 sm:py-10">
          <div className="w-full max-w-[440px]">
            <Outlet />
          </div>
        </div>
        <p className="text-center text-[11px] text-muted/70">
          © 2026 ReptiMart. Data demo tersimpan di browser kamu.
        </p>
      </div>
    </div>
  )
}
