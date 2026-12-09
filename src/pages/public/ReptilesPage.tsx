import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BadgeCheck, BookOpen, Dna, ShieldCheck } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { usePublicCatalog } from '../../store/selectors'
import { SafeImage } from '../../components/common/SafeImage'
import { ProductGrid } from '../../components/products/ProductGrid'
import { EmptyState } from '../../components/common/EmptyState'
import { SectionHeading } from '../../components/common/SectionHeading'
import { photos } from '../../data/photos'
import { cn } from '../../lib/format'

export function ReptilesPage() {
  const products = usePublicCatalog().filter((product) => product.reptile)
  const categories = useAppStore((state) => state.categories)
  const sellers = useAppStore((state) => state.sellers)
  const [species, setSpecies] = useState('all')

  const speciesOptions = [...new Set(products.map((product) => product.reptile?.species).filter(Boolean) as string[])]
  const filtered = species === 'all' ? products : products.filter((product) => product.reptile?.species === species)
  const breederIds = new Set(products.map((product) => product.sellerId))
  const activeBreeders = sellers.filter(
    (seller) => breederIds.has(seller.id) && seller.status === 'approved',
  )

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line bg-forest-deep">
        <div className="pointer-events-none absolute inset-0 scale-pattern-light" aria-hidden="true" />
        <div className="container-page relative grid items-center gap-8 py-10 sm:py-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-[10.5px] font-medium text-cream/70">
              <Dna className="h-3.5 w-3.5 text-sage" /> Katalog reptil hidup
            </p>
            <h1 className="mt-4 max-w-[18ch] font-display text-[34px] font-semibold leading-[1.03] tracking-tight text-cream sm:text-[50px]">
              Reptil captive bred, dengan data yang jelas.
            </h1>
            <p className="mt-4 max-w-[48ch] text-sm leading-relaxed text-cream/55">
              Setiap leopard gecko, crested gecko, ball python, dan bearded dragon di sini berasal dari
              breeder terverifikasi. Lihat morf, usia, ukuran, dan kondisinya sebelum memutuskan.
            </p>
            <div className="mt-6 flex flex-wrap gap-5 text-xs text-cream/60">
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck className="h-4 w-4 text-sage" /> {products.length} reptil tersedia
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-sage" /> {activeBreeders.length} breeder terverifikasi
              </span>
              <Link to="/care" className="inline-flex items-center gap-1.5 transition hover:text-cream">
                <BookOpen className="h-4 w-4 text-sage" /> Panduan sebelum membeli
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <SafeImage
              src={photos.leopardHero}
              alt="Leopard gecko"
              className="aspect-[4/5] rounded-[100px_100px_20px_20px] border border-white/10"
            />
            <div className="flex flex-col gap-3 pt-8 sm:gap-4">
              <SafeImage
                src={photos.ballPython}
                alt="Ball python"
                className="aspect-square rounded-[20px] border border-white/10"
              />
              <SafeImage
                src={photos.crestedGecko}
                alt="Crested gecko"
                className="aspect-[4/5] rounded-[20px_20px_100px_100px] border border-white/10"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-10 sm:py-14">
        <div className="flex flex-col gap-5 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-[26px] font-semibold text-ink sm:text-[32px]">
              Tersedia dari breeder
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">
              Stok dan status dapat berubah. Hubungi seller melalui halaman produk untuk detail terbaru.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSpecies('all')}
              className={cn('chip', species === 'all' && 'chip-active')}
            >
              Semua
            </button>
            {speciesOptions.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setSpecies(option)}
                className={cn('chip', species === option && 'chip-active')}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6">
          {filtered.length === 0 ? (
            <EmptyState
              icon={<Dna className="h-6 w-6" />}
              title="Belum ada reptil untuk spesies ini"
              message="Coba pilih spesies lain atau lihat seluruh katalog reptil. Stok breeder dapat berubah setiap minggu."
              action={
                <button type="button" onClick={() => setSpecies('all')} className="btn-primary">
                  Lihat semua reptil
                </button>
              }
            />
          ) : (
            <ProductGrid products={filtered} />
          )}
        </div>
      </section>

      <section className="border-y border-line/70 bg-sand-light/60">
        <div className="container-page grid gap-8 py-12 sm:py-16 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <p className="text-[11.5px] font-semibold text-moss">Sebelum membawa pulang</p>
            <h2 className="mt-2 font-display text-[26px] font-semibold leading-tight text-forest-deep sm:text-[32px]">
              Siapkan rumahnya lebih dulu.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted">
              Reptil stres saat pindah kandang. Siapkan suhu, hide, dan sumber air minimal 24 jam sebelum
              kedatangan agar masa adaptasi lebih tenang.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link to={`/shop?kategori=${categories.find((category) => category.slug === 'cages')?.slug ?? 'cages'}`} className="btn-primary btn-sm">
                Lihat kandang
              </Link>
              <Link to="/care" className="btn-secondary btn-sm">
                Baca panduan
              </Link>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 lg:col-span-2">
            {[
              { title: 'Gradien suhu', text: 'Sediakan sisi hangat 30–32°C dan sisi sejuk 24–26°C dengan heat mat serta thermostat.' },
              { title: 'Hide dan kelembapan', text: 'Minimal tiga hide, termasuk moist hide untuk membantu proses shedding.' },
              { title: 'Pakan sesuai ukuran', text: 'Berikan serangga yang tidak lebih besar dari jarak mata reptil dan rutin dusting kalsium.' },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-line bg-white p-4 shadow-soft">
                <h3 className="font-display text-[15px] font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 text-[11.5px] leading-relaxed text-muted">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        <SectionHeading
          title="Lengkapi kandangnya"
          description="Kandang dan aksesori dari toko yang sama atau seller lain, semua terverifikasi."
          action={
            <Link to="/shop" className="btn-secondary btn-sm">
              Semua perlengkapan <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        />
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {categories
            .filter((category) => category.slug !== 'live-reptiles')
            .map((category) => (
              <Link
                key={category.id}
                to={`/shop?kategori=${category.slug}`}
                className="group card flex items-center gap-4 p-3 transition hover:-translate-y-0.5 hover:shadow-lift"
              >
                <SafeImage src={category.image} alt={category.name} className="h-16 w-16 shrink-0 rounded-xl" />
                <div className="min-w-0">
                  <p className="font-display text-[15px] font-semibold text-ink transition group-hover:text-forest">
                    {category.name}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-[11px] text-muted">{category.description}</p>
                </div>
                <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-muted transition group-hover:text-forest" />
              </Link>
            ))}
        </div>
      </section>
    </div>
  )
}
