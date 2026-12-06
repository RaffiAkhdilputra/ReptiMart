import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  BadgeCheck,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Package,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
} from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { usePublicCatalog } from '../../store/selectors'
import { SafeImage } from '../../components/common/SafeImage'
import { Breadcrumbs, SectionHeading } from '../../components/common/SectionHeading'
import { QuantityStepper } from '../../components/cart/QuantityStepper'
import { ProductGrid } from '../../components/products/ProductGrid'
import { EmptyState } from '../../components/common/EmptyState'
import { formatDate, formatIDR } from '../../lib/format'

export function ProductDetailPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const products = usePublicCatalog()
  const allSellers = useAppStore((state) => state.sellers)
  const addToCart = useAppStore((state) => state.addToCart)
  const pushToast = useAppStore((state) => state.pushToast)
  const [quantity, setQuantity] = useState(1)
  const [activeImage, setActiveImage] = useState(0)

  const product = products.find((candidate) => candidate.slug === slug)
  const seller = allSellers.find((candidate) => candidate.id === product?.sellerId)
  const category = useAppStore((state) =>
    state.categories.find((item) => item.id === product?.categoryId),
  )

  useEffect(() => {
    setQuantity(1)
    setActiveImage(0)
  }, [slug])

  const related = useMemo(() => {
    if (!product) return []
    const sameCategory = products.filter(
      (candidate) => candidate.categoryId === product.categoryId && candidate.id !== product.id,
    )
    return [...sameCategory, ...products.filter((candidate) => candidate.categoryId !== product.categoryId)]
      .slice(0, 4)
  }, [products, product])

  if (!product) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title="Produk tidak ditemukan"
          message="Produk ini mungkin sudah tidak dijual, atau tokonya sedang menunggu verifikasi ulang. Jelajahi katalog untuk produk lain."
          action={
            <Link to="/shop" className="btn-primary">
              Kembali ke katalog
            </Link>
          }
        />
      </div>
    )
  }

  const soldOut = product.stock <= 0
  const sellerProducts = products.filter((item) => item.sellerId === seller?.id)
  const images = product.images.length > 0 ? product.images : [product.images[0]]

  function handleAdd(goToCheckout = false) {
    if (!product) return
    const result = addToCart(product.id, quantity)
    if (!result.ok) {
      pushToast('error', 'Tidak dapat menambahkan', result.error)
      return
    }
    if (goToCheckout) {
      navigate('/checkout')
      return
    }
    pushToast('success', 'Ditambahkan ke keranjang', `${product.name} · ${quantity} unit`)
  }

  const reptileSpecs = product.reptile
    ? [
        ['Spesies', product.reptile.species],
        ['Morf', product.reptile.morph],
        ['Jenis kelamin', product.reptile.gender],
        ['Usia', product.reptile.age],
        ['Ukuran', product.reptile.size],
        ['Warna', product.reptile.color],
        ['Kondisi kesehatan', product.reptile.condition],
        ['Temperamen', product.reptile.temperament ?? 'Belum diuji'],
        ['Ketersediaan', soldOut ? 'Stok habis' : `${product.stock} ekor tersedia`],
      ]
    : (product.specs ?? []).map((spec) => [spec.label, spec.value])
  
  const generalSpecs = [
    ...reptileSpecs,
    ...(!product.reptile
      ? [
          ['Ketersediaan', soldOut ? 'Stok habis' : `${product.stock} unit tersedia`],
          ['Kategori', category?.name ?? 'Produk'],
        ]
      : []),
  ]

  return (
    <div>
      <div className="container-page pb-4 pt-5 sm:pt-7">
        <Breadcrumbs
          items={[
            { label: 'Beranda', to: '/' },
            { label: 'Katalog', to: '/shop' },
            { label: category?.name ?? 'Produk', to: `/shop?kategori=${category?.slug ?? ''}` },
            { label: product.name },
          ]}
        />
      </div>

      <section className="container-page grid gap-8 pb-10 lg:grid-cols-[1.04fr_0.96fr] lg:gap-12 lg:pb-14">
        <div>
          <div className="overflow-hidden rounded-[24px] border border-line bg-white shadow-soft">
            <SafeImage
              src={images[activeImage]}
              alt={`${product.name}, gambar ${activeImage + 1}`}
              className="aspect-square w-full sm:aspect-[5/4]"
              imgClassName="object-cover"
              loading="eager"
            />
          </div>
          {images.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-2.5">
              {images.slice(0, 4).map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  className={
                    index === activeImage
                      ? 'overflow-hidden rounded-xl border-2 border-forest'
                      : 'overflow-hidden rounded-xl border border-line opacity-75 transition hover:opacity-100'
                  }
                  aria-label={`Lihat gambar ${index + 1}`}
                >
                  <SafeImage src={image} alt={`Thumbnail ${index + 1}`} className="aspect-square w-full" />
                </button>
              ))}
            </div>
          )}

          <div className="mt-6 rounded-card border border-line bg-white p-5 shadow-soft sm:p-6">
            <h2 className="font-display text-xl font-semibold text-ink">
              {product.reptile ? 'Catatan dari breeder' : 'Tentang produk ini'}
            </h2>
            <p className="mt-2.5 whitespace-pre-line text-[13.5px] leading-[1.8] text-muted">
              {product.description}
            </p>
            {product.reptile && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-sage-pale/50 p-3.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                <p className="text-[11.5px] leading-relaxed text-forest/80">
                  Kondisi: {product.reptile.condition}. Disarankan tetap melakukan observasi 7–14 hari
                  setelah kedatangan sebelum menambahkan hewan lain.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="min-w-0">
          <div className="lg:sticky lg:top-[88px]">
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <Link
                to={`/shop?kategori=${category?.slug ?? ''}`}
                className="rounded-full bg-sage-pale px-2.5 py-1 font-semibold text-forest"
              >
                {category?.name ?? 'Produk'}
              </Link>
              <span className="text-muted">Ditambahkan {formatDate(product.createdAt)}</span>
            </div>
            <h1 className="mt-3 font-display text-[30px] font-semibold leading-[1.08] tracking-tight text-forest-deep sm:text-[40px]">
              {product.name}
            </h1>

            <Link
              to={`/shop?q=${encodeURIComponent(seller?.storeName ?? '')}`}
              className="mt-3 inline-flex items-center gap-2 rounded-full border border-line bg-white px-2 py-1.5 pr-3 transition hover:border-sage"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-forest text-[9px] font-bold text-cream">
                {seller?.storeName.slice(0, 2).toUpperCase()}
              </span>
              <span className="text-[11.5px] font-semibold text-ink">{seller?.storeName}</span>
              <BadgeCheck className="h-3.5 w-3.5 text-moss" />
            </Link>

            <div className="mt-5 flex flex-wrap items-end gap-3">
              <p className="font-display text-[32px] font-bold leading-none tracking-tight text-forest">
                {formatIDR(product.price)}
              </p>
              <span
                className={
                  soldOut
                    ? 'rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-700'
                    : 'rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700'
                }
              >
                {soldOut ? 'Stok habis' : `Stok ${product.stock}`}
              </span>
            </div>

            <p className="mt-4 text-[13.5px] leading-[1.8] text-muted">
              {product.reptile
                ? `${product.reptile.species} ${product.reptile.morph}, ${product.reptile.gender.toLowerCase()}, usia ${product.reptile.age}. ${product.description.split('.')[0]}.`
                : product.description.split('.').slice(0, 2).join('.') + '.'}
            </p>

            <div className="mt-6 rounded-card border border-line bg-white p-4 shadow-soft sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] text-muted">Jumlah</p>
                  <p className="mt-0.5 text-[11.5px] font-medium text-ink">
                    Maksimal {Math.max(product.stock, 1)} unit
                  </p>
                </div>
                <QuantityStepper
                  value={quantity}
                  onChange={setQuantity}
                  min={1}
                  max={Math.max(product.stock, 1)}
                  disabled={soldOut}
                />
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handleAdd(false)}
                  disabled={soldOut}
                  className="btn-secondary btn-lg w-full"
                >
                  <ShoppingBag className="h-4 w-4" /> Tambah ke keranjang
                </button>
                <button
                  type="button"
                  onClick={() => handleAdd(true)}
                  disabled={soldOut}
                  className="btn-primary btn-lg w-full"
                >
                  Beli sekarang
                </button>
              </div>
              <p className="mt-3 text-center text-[10.5px] leading-relaxed text-muted">
                Total sementara: <strong className="font-semibold text-ink">{formatIDR(product.price * quantity)}</strong>
              </p>
            </div>

            <div className="mt-4 divide-y divide-line rounded-card border border-line bg-white px-4 shadow-soft sm:px-5">
              <div className="flex items-start gap-3 py-3.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-moss" />
                <div>
                  <p className="text-[12px] font-semibold text-ink">Pembayaran diverifikasi admin</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                    Transfer bank atau QRIS. Status pesanan diperbarui setelah bukti pembayaran diperiksa.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 py-3.5">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-moss" />
                <div>
                  <p className="text-[12px] font-semibold text-ink">
                    {product.reptile ? 'Pengiriman reptil hidup' : 'Pengiriman reguler'}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                    {product.reptile
                      ? 'Jadwal pengiriman dikoordinasikan admin dan seller setelah pembayaran terverifikasi.'
                      : 'Dikemas dengan aman dan dikirim setelah pembayaran terverifikasi.'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 py-3.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-moss" />
                <div>
                  <p className="text-[12px] font-semibold text-ink">Dikirim dari {seller?.city}</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                    {sellerProducts.length} produk aktif dari toko ini.
                  </p>
                </div>
              </div>
            </div>

            <a
              href={`mailto:${seller?.email}?subject=${encodeURIComponent(`Pertanyaan produk: ${product.name}`)}`}
              className="mt-3 flex items-center justify-center gap-2 rounded-full py-2 text-[11.5px] font-semibold text-muted transition hover:text-forest"
            >
              <MessageCircle className="h-3.5 w-3.5" /> Tanya seller sebelum membeli
            </a>
          </div>
        </div>
      </section>

      <section className="border-y border-line/70 bg-white/50">
        <div className="container-page grid gap-8 py-10 sm:py-14 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="rounded-card border border-line bg-white p-5 shadow-soft sm:p-7">
            <h2 className="font-display text-xl font-semibold text-ink">
              {product.reptile ? 'Detail reptil' : 'Spesifikasi produk'}
            </h2>
            <p className="mt-1 text-xs text-muted">
              Informasi ini diisi langsung oleh seller dan menjadi acuan sebelum kamu membeli.
            </p>
            <dl className="mt-5 grid gap-x-8 gap-y-0 sm:grid-cols-2">
              {generalSpecs.map(([label, value]) => (
                <div key={label} className="flex items-start justify-between gap-3 border-b border-line py-3 last:border-b-0">
                  <dt className="text-[11.5px] text-muted">{label}</dt>
                  <dd className="max-w-[65%] text-right text-[12px] font-medium leading-relaxed text-ink">{value}</dd>
                </div>
              ))}
            </dl>
            {product.reptile && (
              <p className="mt-5 rounded-xl bg-sand-light/70 px-4 py-3 text-[11px] leading-relaxed text-ink/70">
                Reptil hidup membutuhkan persiapan kandang sebelum kedatangan. Baca{' '}
                <Link to="/care" className="font-semibold text-forest underline decoration-sage underline-offset-2">
                  panduan habitat
                </Link>{' '}
                dan siapkan suhu, hide, serta sumber air.
              </p>
            )}
          </div>

          <div className="rounded-card border border-line bg-white p-5 shadow-soft sm:p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest text-sm font-bold text-cream">
                {seller?.storeName.slice(0, 2).toUpperCase()}
              </span>
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="font-display text-lg font-semibold text-ink">{seller?.storeName}</h2>
                  <BadgeCheck className="h-4 w-4 text-moss" />
                </div>
                <p className="mt-0.5 text-[11px] text-muted">Terverifikasi admin · {seller?.city}</p>
              </div>
            </div>
            <p className="mt-4 text-[12.5px] leading-relaxed text-muted">{seller?.description}</p>
            <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-cream/80 p-3 text-center">
              <div>
                <p className="font-display text-lg font-semibold text-forest">{sellerProducts.length}</p>
                <p className="text-[10px] text-muted">Produk aktif</p>
              </div>
              <div className="border-l border-line">
                <p className="font-display text-lg font-semibold text-forest">{product.sold}+</p>
                <p className="text-[10px] text-muted">Terjual</p>
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <Link
                to={`/shop?q=${encodeURIComponent(seller?.storeName ?? '')}`}
                className="btn-secondary btn-sm w-full"
              >
                <Store className="h-3.5 w-3.5" /> Lihat semua produk toko
              </Link>
              <p className="text-center text-[10px] text-muted">
                Bergabung sejak {seller?.verifiedAt ? formatDate(seller.verifiedAt) : formatDate(seller?.appliedAt ?? '')}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        <SectionHeading
          title="Mungkin kamu juga butuh"
          description="Produk lain yang sering dibeli bersama reptil dan perlengkapannya."
          action={
            <Link to={`/shop?kategori=${category?.slug ?? ''}`} className="btn-secondary btn-sm">
              Lihat kategori
            </Link>
          }
        />
        <ProductGrid products={related} className="mt-6" />
      </section>
    </div>
  )
}
