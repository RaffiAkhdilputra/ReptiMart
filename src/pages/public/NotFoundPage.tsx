import { Link } from 'react-router-dom'
import { Compass, Home, Search } from 'lucide-react'
import { EmptyState } from '../../components/common/EmptyState'

export function NotFoundPage() {
  return (
    <div className="container-page py-16 sm:py-24">
      <div className="mx-auto max-w-xl">
        <p className="text-center font-display text-[72px] font-bold leading-none tracking-tight text-forest sm:text-[96px]">
          404
        </p>
        <EmptyState
          icon={<Compass className="h-6 w-6" />}
          title="Halaman tidak ditemukan"
          message="Halaman yang kamu cari mungkin sudah dipindahkan. Kembali ke beranda atau jelajahi katalog reptil dan panduan perawatan."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Link to="/" className="btn-primary">
                <Home className="h-4 w-4" /> Ke beranda
              </Link>
              <Link to="/shop" className="btn-secondary">
                <Search className="h-4 w-4" /> Jelajahi katalog
              </Link>
            </div>
          }
          className="mt-2"
        />
      </div>
    </div>
  )
}
