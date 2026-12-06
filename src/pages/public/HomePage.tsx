import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Leaf,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Store,
  Truck,
} from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { usePublicCatalog } from '../../store/selectors'
import { SectionHeading } from '../../components/common/SectionHeading'
import { SafeImage } from '../../components/common/SafeImage'
import { ProductGrid } from '../../components/products/ProductGrid'
import { photos } from '../../data/photos'
import { articleCategoryLabels } from '../../lib/constants'
import { formatDate, formatIDR } from '../../lib/format'

const trustItems = [
  { icon: ShieldCheck, title: 'Seller terverifikasi', sub: 'Lewat kurasi admin' },
  { icon: PackageCheck, title: 'Informasi produk jelas', sub: 'Morf, stok, dan kondisi' },
  { icon: Truck, title: 'Pengiriman terkoordinasi', sub: 'Termasuk reptil hidup' },
  { icon: BookOpen, title: 'Panduan perawatan', sub: 'Gratis untuk pemula' },
]

export function HomePage() {
  const products = usePublicCatalog()
  const categories = useAppStore((state) => state.categories)
  const allArticles = useAppStore((state) => state.articles)
  const articles = useMemo(
    () =>
      [...allArticles]
        .filter((article) => article.published)
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [allArticles],
  )
  const sellers = useAppStore((state) => state.sellers)
  const activeSellers = sellers.filter((seller) => seller.status === 'approved').length

  const featured = [...products].sort((a, b) => b.sold - a.sold).slice(0, 4)
  const reptiles = products
    .filter((product) => product.reptile)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3)
  const heroProduct = products.find((product) => product.slug === 'leopard-gecko-mack-snow') ?? reptiles[0]
  const heroSeller = sellers.find((seller) => seller.id === heroProduct?.sellerId)
  const categoryCounts = categories.reduce<Record<string, number>>((acc, category) => {
    acc[category.id] = products.filter((product) => product.categoryId === category.id).length
    return acc
  }, {})
  const featuredArticles = articles.slice(0, 3)

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line/70">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_20%,rgba(143,175,135,0.22),transparent_55%),radial-gradient(ellipse_at_10%_90%,rgba(232,220,197,0.35),transparent_50%)]" />
        <div className="container-page relative grid items-center gap-10 pb-12 pt-9 lg:grid-cols-[1.04fr_0.96fr] lg:gap-14 lg:pb-20 lg:pt-16">
          <div className="animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-sage/50 bg-white/70 px-3 py-1.5 text-[11.5px] font-medium text-forest backdrop-blur-sm">
              <BadgeCheck className="h-3.5 w-3.5 text-moss" />
              Marketplace reptil dengan seller terkurasi
            </div>
            <h1 className="mt-5 max-w-[12ch] font-display text-[clamp(2.7rem,6vw,4.9rem)] font-semibold leading-[0.96] tracking-[-0.045em] text-forest-deep">
              Semua kebutuhan reptilmu, dalam satu tempat.
            </h1>
            <p className="mt-5 max-w-[46ch] text-[14.5px] leading-relaxed text-muted sm:text-[16px]">
              Temukan reptil captive bred, pakan, kandang, dan perlengkapan dari breeder terverifikasi.
              Lengkap dengan informasi morf dan panduan perawatan sebelum kamu membawa pulang.
            </p>
            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <Link to="/shop" className="btn-primary btn-lg group">
                Jelajahi marketplace
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link to="/care" className="btn-secondary btn-lg">
                <BookOpen className="h-4 w-4" /> Pelajari perawatan
              </Link>
            </div>
            <div className="mt-8 flex items-center gap-4 text-[11.5px] text-muted">
              <div className="flex items-center gap-1.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sage-pale text-forest">
                  <Store className="h-3 w-3" />
                </span>
                <span>
                  <strong className="font-semibold text-ink">{activeSellers} toko aktif</strong> di kurasi
                </span>
              </div>
              <span className="h-4 w-px bg-line" />
              <div className="flex items-center gap-1.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sage-pale text-forest">
                  <Leaf className="h-3 w-3" />
                </span>
                <span>
                  <strong className="font-semibold text-ink">{products.length} produk</strong> tersedia
                </span>
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[470px] lg:mx-0 lg:justify-self-end">
            <div
              className="pointer-events-none absolute -inset-x-6 bottom-12 top-20 scale-pattern rounded-[48px] opacity-70"
              aria-hidden="true"
            />
            <div className="relative">
              <SafeImage
                src={photos.leopardHero}
                alt="Leopard gecko Mack Snow di atas kayu"
                className="aspect-[4/5] w-full rounded-[210px_210px_28px_28px] shadow-lift sm:rounded-[230px_230px_32px_32px]"
                imgClassName="object-center"
                loading="eager"
              />
              <div className="absolute right-3 top-[32%] hidden items-center gap-1.5 rounded-full border border-line bg-white/95 px-3 py-1.5 text-[10.5px] font-semibold text-forest shadow-soft backdrop-blur sm:flex">
                <Sparkles className="h-3 w-3 text-sand-deep" />
                Captive bred
              </div>

              {heroProduct && (
                <div className="absolute inset-x-3 bottom-3 rounded-[20px] border border-white/60 bg-white/95 p-3.5 shadow-lift backdrop-blur-md sm:inset-x-4 sm:bottom-4 sm:p-4">
                  <div className="flex items-center justify-between gap-2 text-[10.5px] text-muted">
                    <span className="inline-flex items-center gap-1 font-semibold text-moss">
                      <BadgeCheck className="h-3.5 w-3.5" /> {heroSeller?.storeName ?? 'Breeder terverifikasi'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {heroSeller?.city ?? 'Indonesia'}
                    </span>
                  </div>
                  <div className="mt-2 flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-display text-[15px] font-semibold text-ink">
                        {heroProduct.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted">
                        {heroProduct.reptile?.gender} · {heroProduct.reptile?.age} · {heroProduct.reptile?.size}
                      </p>
                      <p className="mt-1.5 font-display text-lg font-bold leading-none text-forest">
                        {formatIDR(heroProduct.price)}
                      </p>
                    </div>
                    <Link
                      to={`/product/${heroProduct.slug}`}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest text-cream transition hover:bg-forest-deep"
                      aria-label={`Lihat ${heroProduct.name}`}
                    >
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-line/70 bg-white/55">
          <div className="container-page grid grid-cols-2 gap-x-4 gap-y-4 py-4 sm:grid-cols-4 sm:gap-2">
            {trustItems.map((item) => (
              <div key={item.title} className="flex items-center gap-2.5">
                <item.icon className="h-4.5 w-4.5 shrink-0 text-moss" />
                <div>
                  <p className="text-[11.5px] font-semibold leading-tight text-ink">{item.title}</p>
                  <p className="mt-0.5 text-[10.5px] text-muted">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-14 sm:py-20">
        <SectionHeading
          title="Mulai dari kebutuhannya"
          description="Empat kategori utama untuk merawat reptil dari kandang pertama sampai rutinitas harian."
          action={
            <Link to="/shop" className="group inline-flex items-center gap-1.5 text-sm font-semibold text-forest">
              Lihat semua produk
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          }
        />
        <div className="mt-7 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/shop?kategori=${category.slug}`}
              className="group relative overflow-hidden rounded-[22px] bg-forest-deep shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift"
            >
              <SafeImage
                src={category.image}
                alt={category.name}
                className="aspect-[3/4] w-full opacity-80 transition duration-500 group-hover:scale-105 group-hover:opacity-70"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-deep via-forest-deep/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[10px] font-medium text-cream/85 backdrop-blur-sm">
                  {categoryCounts[category.id] ?? 0} produk
                </span>
                <h3 className="mt-3 font-display text-xl font-semibold text-cream">{category.name}</h3>
                <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-cream/55">
                  {category.description}
                </p>
                <span className="mt-4 flex h-8 w-8 items-center justify-center rounded-full bg-cream text-forest transition group-hover:bg-sand">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-line/70 bg-white/50">
        <div className="container-page py-14 sm:py-20">
          <SectionHeading
            title="Produk yang paling dicari keeper"
            description="Katalog pilihan dari seller yang sudah lolos verifikasi. Stok diperbarui langsung oleh toko."
            action={
              <Link to="/shop" className="btn-secondary">
                Semua produk <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />
          <ProductGrid products={featured} className="mt-7" />
        </div>
      </section>

      <section className="relative overflow-hidden bg-forest-deep">
        <div className="pointer-events-none absolute inset-0 scale-pattern-light" aria-hidden="true" />
        <div className="container-page relative py-14 sm:py-20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-[11.5px] font-semibold text-sage">Pilihan breeder</p>
              <h2 className="mt-2 font-display text-[28px] font-semibold leading-[1.1] text-cream sm:text-[36px]">
                Reptil dengan informasi yang bisa kamu percaya.
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-cream/55">
                Setiap listing mencantumkan spesies, morf, jenis kelamin, usia, ukuran, dan kondisi
                kesehatan. Tanyakan detail sebelum membeli.
              </p>
            </div>
            <Link to="/reptiles" className="btn-sand shrink-0 self-start sm:self-auto">
              Lihat semua reptil <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {reptiles.map((product) => (
              <Link
                key={product.id}
                to={`/product/${product.slug}`}
                className="group rounded-[24px] border border-white/10 bg-white/[0.055] p-2 transition duration-300 hover:-translate-y-1 hover:border-sage/40 hover:bg-white/[0.08]"
              >
                <div className="relative">
                  <SafeImage
                    src={product.images[0]}
                    alt={product.name}
                    className="aspect-[4/3] w-full rounded-[18px]"
                    imgClassName="transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold text-forest">
                    {product.reptile?.morph}
                  </span>
                </div>
                <div className="px-2.5 pb-2.5 pt-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[10.5px] font-medium text-sage">{product.reptile?.species}</p>
                      <h3 className="mt-0.5 font-display text-[17px] font-semibold leading-snug text-cream">
                        {product.name}
                      </h3>
                    </div>
                    <span className="rounded-full border border-white/15 px-2 py-1 text-[10px] text-cream/70">
                      {product.reptile?.gender}
                    </span>
                  </div>
                  <dl className="mt-3.5 grid grid-cols-3 gap-2 border-y border-white/10 py-3">
                    {[
                      ['Usia', product.reptile?.age],
                      ['Ukuran', product.reptile?.size],
                      ['Warna', product.reptile?.color],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <dt className="text-[9.5px] text-cream/40">{label}</dt>
                        <dd className="mt-0.5 truncate text-[11px] font-medium text-cream/85">{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-3.5 flex items-center justify-between gap-3">
                    <p className="font-display text-lg font-bold text-sand">{formatIDR(product.price)}</p>
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-cream/60 transition group-hover:text-cream">
                      Lihat detail <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-14 sm:py-20">
        <SectionHeading
          title="Catatan perawatan dari keeper"
          description="Panduan singkat yang bisa langsung dipraktikkan, ditulis oleh breeder dan praktisi reptil."
          action={
            <Link to="/care" className="group inline-flex items-center gap-1.5 text-sm font-semibold text-forest">
              Semua panduan
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          }
        />
        <div className="mt-7 grid gap-4 lg:grid-cols-3">
          {featuredArticles[0] && (
            <Link to={`/care/${featuredArticles[0].slug}`} className="group card overflow-hidden lg:col-span-2">
              <div className="grid h-full sm:grid-cols-[1.05fr_1fr]">
                <SafeImage
                  src={featuredArticles[0].image}
                  alt={featuredArticles[0].title}
                  className="aspect-[16/10] h-full w-full sm:aspect-auto sm:min-h-[300px]"
                  imgClassName="transition duration-500 group-hover:scale-[1.03]"
                />
                <div className="flex flex-col justify-between p-5 sm:p-6">
                  <div>
                    <div className="flex items-center gap-2 text-[10.5px] font-semibold text-moss">
                      {articleCategoryLabels[featuredArticles[0].category]} · {featuredArticles[0].readMinutes} menit baca
                    </div>
                    <h3 className="mt-2.5 font-display text-[22px] font-semibold leading-[1.15] text-ink transition group-hover:text-forest">
                      {featuredArticles[0].title}
                    </h3>
                    <p className="mt-2.5 line-clamp-3 text-[12.5px] leading-relaxed text-muted">
                      {featuredArticles[0].excerpt}
                    </p>
                  </div>
                  <div className="mt-5 flex items-center justify-between text-[11px] text-muted">
                    <span>{featuredArticles[0].author}</span>
                    <span>{formatDate(featuredArticles[0].publishedAt)}</span>
                  </div>
                </div>
              </div>
            </Link>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {featuredArticles.slice(1, 3).map((article) => (
              <Link
                key={article.id}
                to={`/care/${article.slug}`}
                className="group card flex overflow-hidden"
              >
                <SafeImage
                  src={article.image}
                  alt={article.title}
                  className="w-[38%] shrink-0"
                  imgClassName="transition duration-500 group-hover:scale-105"
                />
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <p className="text-[10px] font-semibold text-moss">{articleCategoryLabels[article.category]}</p>
                    <h3 className="mt-1.5 line-clamp-3 font-display text-[15px] font-semibold leading-snug text-ink transition group-hover:text-forest">
                      {article.title}
                    </h3>
                  </div>
                  <p className="mt-3 text-[10.5px] text-muted">{article.readMinutes} menit baca</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-line/70 bg-sand-light/60">
        <div className="container-page grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
          <div className="relative mx-auto w-full max-w-[430px]">
            <SafeImage
              src={photos.crestedGecko}
              alt="Crested gecko di antara tanaman"
              className="aspect-[4/5] w-full rounded-[24px_130px_24px_24px] shadow-soft"
            />
            <div className="absolute -bottom-5 -left-3 max-w-[230px] rounded-2xl border border-line bg-white p-4 shadow-lift sm:-left-6">
              <p className="text-[10.5px] font-semibold text-moss">Kurasi, bukan sekadar listing</p>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">
                Setiap toko diperiksa sebelum produknya tayang di katalog publik.
              </p>
            </div>
          </div>
          <div>
            <p className="text-[11.5px] font-semibold text-moss">Kenapa ReptiMart</p>
            <h2 className="mt-2 max-w-[20ch] font-display text-[30px] font-semibold leading-[1.08] tracking-tight text-forest-deep sm:text-[40px]">
              Dibangun untuk keeper, bukan cuma untuk jualan.
            </h2>
            <p className="mt-4 max-w-[52ch] text-sm leading-relaxed text-muted">
              Kami menggabungkan marketplace yang tertata dengan ilmu perawatan yang bisa dipertanggungjawabkan.
              Tujuannya sederhana: reptil sampai ke rumah yang siap merawatnya.
            </p>
            <div className="mt-7 grid gap-x-6 gap-y-5 sm:grid-cols-2">
              {[
                {
                  icon: ShieldCheck,
                  title: 'Seller melalui verifikasi',
                  text: 'Admin meninjau profil, deskripsi toko, dan kontak sebelum toko dapat berjualan.',
                },
                {
                  icon: PackageCheck,
                  title: 'Data produk terstruktur',
                  text: 'Morf, usia, ukuran, kondisi, dan stok ditulis jelas agar kamu tahu yang dibeli.',
                },
                {
                  icon: BookOpen,
                  title: 'Edukasi yang membumi',
                  text: 'Artikel ditulis praktis, bukan sekadar teori, untuk keeper baru maupun lama.',
                },
                {
                  icon: Truck,
                  title: 'Pengiriman dibicarakan',
                  text: 'Untuk reptil hidup, admin mengoordinasikan jadwal kirim setelah pembayaran terverifikasi.',
                },
              ].map((item) => (
                <div key={item.title} className="border-t border-forest/15 pt-4">
                  <item.icon className="h-5 w-5 text-forest" />
                  <h3 className="mt-2.5 font-display text-[15px] font-semibold text-ink">{item.title}</h3>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-muted">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-14 sm:py-20">
        <div className="relative overflow-hidden rounded-[28px] bg-forest">
          <div className="pointer-events-none absolute inset-0 scale-pattern-light" aria-hidden="true" />
          <div className="relative grid items-center gap-6 p-7 sm:p-10 lg:grid-cols-[1.2fr_0.8fr] lg:p-12">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-[10.5px] font-medium text-cream/70">
                <Store className="h-3.5 w-3.5 text-sage" /> Untuk breeder dan toko reptil
              </span>
              <h2 className="mt-4 max-w-[18ch] font-display text-[28px] font-semibold leading-[1.08] text-cream sm:text-[38px]">
                Koleksimu layak ditemukan keeper yang tepat.
              </h2>
              <p className="mt-3 max-w-[48ch] text-sm leading-relaxed text-cream/55">
                Buka toko, lengkapi profil, dan ajukan verifikasi. Setelah disetujui admin, produkmu bisa
                tayang di marketplace bersama panduan perawatan ReptiMart.
              </p>
              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <Link to="/register/seller" className="btn-sand">
                  Ajukan toko sekarang <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/care" className="btn-dark-outline">
                  Baca panduan perawatan
                </Link>
              </div>
            </div>
            <div className="hidden justify-self-end lg:block">
              <SafeImage
                src={photos.leopardDriftwood}
                alt="Leopard gecko di atas driftwood"
                className="aspect-square w-[230px] rounded-[110px_110px_24px_24px] border border-white/10"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
