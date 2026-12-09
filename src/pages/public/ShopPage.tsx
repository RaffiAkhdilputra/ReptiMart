import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ChevronDown,
  LayoutGrid,
  List,
  PackageSearch,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { usePublicCatalog } from '../../store/selectors'
import { ProductGrid } from '../../components/products/ProductGrid'
import { FilterSidebar, priceRanges } from '../../components/products/FilterSidebar'
import { EmptyState } from '../../components/common/EmptyState'
import { Breadcrumbs } from '../../components/common/SectionHeading'
import { Modal } from '../../components/common/Modal'
import { cn } from '../../lib/format'

const suppliesSlugs = ['food', 'cages', 'accessories']

function inPriceRange(price: number, range: string) {
  if (range === 'under-100') return price < 100000
  if (range === '100-500') return price >= 100000 && price <= 500000
  if (range === '500-1500') return price > 500000 && price <= 1500000
  if (range === 'above-1500') return price > 1500000
  return true
}

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const products = usePublicCatalog()
  const categories = useAppStore((state) => state.categories)
  const sellers = useAppStore((state) => state.sellers)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [visibleCount, setVisibleCount] = useState(8)

  const q = searchParams.get('q') ?? ''
  const groupSupplies = searchParams.get('grup') === 'supplies'
  const categoryParam = searchParams.get('kategori') ?? ''
  const selectedSlugs = groupSupplies
    ? suppliesSlugs
    : categoryParam.split(',').filter(Boolean)
  const selectedSpecies = searchParams.get('spesies') ?? 'all'
  const selectedMorph = searchParams.get('morf') ?? 'all'
  const priceRange = searchParams.get('harga') ?? 'all'
  const availableOnly = searchParams.get('tersedia') === '1'
  const sort = searchParams.get('urut') ?? 'newest'
  const view = searchParams.get('tampil') === 'list' ? 'list' : 'grid'

  useEffect(() => {
    setVisibleCount(8)
  }, [searchParams])

  function updateParams(updates: Record<string, string | null>, replace = true) {
    const next = new URLSearchParams(searchParams)
    Object.entries(updates).forEach(([key, value]) => {
      if (!value || value === 'all' || value === '') next.delete(key)
      else next.set(key, value)
    })
    setSearchParams(next, { replace })
  }

  function handleToggleCategory(categoryId: string) {
    const slug = categories.find((category) => category.id === categoryId)?.slug
    if (!slug) return
    const base = groupSupplies ? [...suppliesSlugs] : selectedSlugs
    const next = base.includes(slug) ? base.filter((item) => item !== slug) : [...base, slug]
    updateParams({
      grup: null,
      kategori: next.length > 0 ? next.join(',') : null,
    })
  }

  function clearFilters() {
    setSearchParams({}, { replace: true })
  }

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase()
    const sellerNames = new Map(sellers.map((seller) => [seller.id, seller.storeName]))
    const categoryMap = new Map(categories.map((category) => [category.id, category]))

    const result = products.filter((product) => {
      const category = categoryMap.get(product.categoryId)
      const sellerName = sellerNames.get(product.sellerId) ?? ''
      const haystack = [
        product.name,
        product.description,
        product.reptile?.species,
        product.reptile?.morph,
        category?.name,
        sellerName,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      if (query && !haystack.includes(query)) return false
      if (selectedSlugs.length > 0 && !selectedSlugs.includes(category?.slug ?? '')) return false
      if (!inPriceRange(product.price, priceRange)) return false
      if (selectedSpecies !== 'all' && product.reptile?.species !== selectedSpecies) return false
      if (selectedMorph !== 'all' && product.reptile?.morph !== selectedMorph) return false
      if (availableOnly && product.stock <= 0) return false
      return true
    })

    return result.sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price
      if (sort === 'price-desc') return b.price - a.price
      return b.createdAt.localeCompare(a.createdAt)
    })
  }, [products, sellers, categories, q, selectedSlugs, priceRange, selectedSpecies, selectedMorph, availableOnly, sort])

  const speciesOptions = [...new Set(products.map((product) => product.reptile?.species).filter(Boolean) as string[])]
  const morphOptions = [
    ...new Set(
      products
        .filter((product) => selectedSpecies === 'all' || product.reptile?.species === selectedSpecies)
        .map((product) => product.reptile?.morph)
        .filter(Boolean) as string[],
    ),
  ]
  const categoryCounts = categories.reduce<Record<string, number>>((acc, category) => {
    acc[category.id] = products.filter((product) => product.categoryId === category.id).length
    return acc
  }, {})
  const hasFilters =
    Boolean(q) || selectedSlugs.length > 0 || priceRange !== 'all' || selectedSpecies !== 'all' ||
    selectedMorph !== 'all' || availableOnly || groupSupplies
  const visibleProducts = filtered.slice(0, visibleCount)

  const filterProps = {
    categories,
    categoryCounts,
    selectedCategories: categories.filter((category) => selectedSlugs.includes(category.slug)).map((category) => category.id),
    onToggleCategory: handleToggleCategory,
    speciesOptions,
    selectedSpecies,
    onSpeciesChange: (value: string) => updateParams({ spesies: value }),
    morphOptions,
    selectedMorph,
    onMorphChange: (value: string) => updateParams({ morf: value }),
    priceRange,
    onPriceRangeChange: (value: string) => updateParams({ harga: value }),
    availableOnly,
    onAvailableOnlyChange: (value: boolean) => updateParams({ tersedia: value ? '1' : null }),
    onClear: clearFilters,
    resultCount: filtered.length,
    hasFilters,
  }

  const activeChips: { label: string; onRemove: () => void }[] = []
  if (q) activeChips.push({ label: `"${q}"`, onRemove: () => updateParams({ q: null }) })
  categories
    .filter((category) => selectedSlugs.includes(category.slug))
    .forEach((category) =>
      activeChips.push({ label: category.name, onRemove: () => handleToggleCategory(category.id) }),
    )
  if (selectedSpecies !== 'all') {
    activeChips.push({ label: selectedSpecies, onRemove: () => updateParams({ spesies: null, morf: null }) })
  }
  if (selectedMorph !== 'all') {
    activeChips.push({ label: selectedMorph, onRemove: () => updateParams({ morf: null }) })
  }
  if (priceRange !== 'all') {
    activeChips.push({
      label: priceRanges.find((range) => range.value === priceRange)?.label ?? 'Harga',
      onRemove: () => updateParams({ harga: null }),
    })
  }
  if (availableOnly) {
    activeChips.push({ label: 'Stok tersedia', onRemove: () => updateParams({ tersedia: null }) })
  }

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line/70 bg-sage-pale/30">
        <div className="pointer-events-none absolute inset-0 scale-pattern opacity-60" aria-hidden="true" />
        <div className="container-page relative py-8 sm:py-11">
          <Breadcrumbs items={[{ label: 'Beranda', to: '/' }, { label: 'Katalog' }]} />
          <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="font-display text-[32px] font-semibold leading-[1.05] tracking-tight text-forest-deep sm:text-[44px]">
                {groupSupplies ? 'Pakan & perlengkapan' : 'Katalog ReptiMart'}
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
                {groupSupplies
                  ? 'Semua kebutuhan harian reptilmu: pakan, suplemen, kandang, dan aksesori dari seller terverifikasi.'
                  : 'Cari reptil, pakan, kandang, dan aksesori dari breeder dan toko yang sudah diverifikasi admin.'}
              </p>
            </div>
            <div className="w-full lg:max-w-[390px]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  value={q}
                  onChange={(event) => updateParams({ q: event.target.value })}
                  placeholder="Cari produk, spesies, atau morf..."
                  className="input h-11 rounded-full border-white bg-white pl-11 pr-10 shadow-sm"
                  aria-label="Cari produk"
                />
                {q && (
                  <button
                    type="button"
                    onClick={() => updateParams({ q: null })}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted transition hover:bg-sage-pale hover:text-forest"
                    aria-label="Hapus kata kunci"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page py-7 sm:py-10">
        <div className="flex flex-col gap-7 lg:grid lg:grid-cols-[272px_1fr] lg:items-start lg:gap-8">
          <aside className="hidden lg:sticky lg:top-[86px] lg:block">
            <FilterSidebar {...filterProps} />
          </aside>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-muted">
                  <span className="font-semibold text-ink">{filtered.length}</span> produk ditemukan
                  {q && <> untuk pencarian “{q}”</>}
                </p>
                {visibleCount < filtered.length && (
                  <p className="mt-0.5 text-[11px] text-muted/70">
                    Menampilkan {visibleProducts.length} produk pertama
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="btn-secondary btn-sm lg:hidden"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" /> Filter
                  {hasFilters && <span className="h-1.5 w-1.5 rounded-full bg-forest" />}
                </button>
                <div className="relative">
                  <select
                    value={sort}
                    onChange={(event) => updateParams({ urut: event.target.value })}
                    className="h-9 appearance-none rounded-full border border-line bg-white pl-3.5 pr-9 text-xs font-medium text-ink outline-none focus:border-moss"
                    aria-label="Urutkan produk"
                  >
                    <option value="newest">Terbaru</option>
                    <option value="price-asc">Harga terendah</option>
                    <option value="price-desc">Harga tertinggi</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                </div>
                <div className="hidden items-center rounded-full border border-line bg-white p-1 sm:flex">
                  <button
                    type="button"
                    onClick={() => updateParams({ tampil: null })}
                    aria-label="Tampilan grid"
                    aria-pressed={view === 'grid'}
                    className={cn(
                      'flex h-7 w-7 items-center justify-center rounded-full transition',
                      view === 'grid' ? 'bg-sage-pale text-forest' : 'text-muted hover:text-forest',
                    )}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateParams({ tampil: 'list' })}
                    aria-label="Tampilan daftar"
                    aria-pressed={view === 'list'}
                    className={cn(
                      'flex h-7 w-7 items-center justify-center rounded-full transition',
                      view === 'list' ? 'bg-sage-pale text-forest' : 'text-muted hover:text-forest',
                    )}
                  >
                    <List className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {activeChips.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={chip.onRemove}
                    className="inline-flex items-center gap-1.5 rounded-full border border-sage/60 bg-sage-pale/60 px-3 py-1.5 text-[11px] font-medium text-forest transition hover:bg-sage-pale"
                  >
                    {chip.label}
                    <X className="h-3 w-3" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-[11px] font-semibold text-muted underline decoration-line underline-offset-2 transition hover:text-forest"
                >
                  Hapus semua
                </button>
              </div>
            )}

            <div className="mt-5">
              {filtered.length === 0 ? (
                <EmptyState
                  icon={<PackageSearch className="h-6 w-6" />}
                  title="Belum ada produk yang cocok"
                  message="Coba kata kunci lain, longgarkan filter harga, atau reset semua filter untuk melihat seluruh katalog."
                  action={
                    <button type="button" onClick={clearFilters} className="btn-primary">
                      Reset filter
                    </button>
                  }
                />
              ) : (
                <>
                  <ProductGrid products={visibleProducts} view={view} />
                  {visibleCount < filtered.length && (
                    <div className="mt-8 flex flex-col items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setVisibleCount((count) => count + 8)}
                        className="btn-secondary"
                      >
                        Muat lebih banyak
                      </button>
                      <p className="text-[11px] text-muted">
                        {visibleProducts.length} dari {filtered.length} produk
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        title="Filter produk"
        description={`${filtered.length} produk cocok dengan filter ini.`}
        footer={
          <>
            <button type="button" onClick={clearFilters} className="btn-secondary">
              Reset filter
            </button>
            <button type="button" onClick={() => setMobileFiltersOpen(false)} className="btn-primary">
              Terapkan
            </button>
          </>
        }
      >
        <FilterSidebar {...filterProps} />
      </Modal>

      <div className="border-t border-line bg-white/40">
        <div className="container-page flex flex-col items-start justify-between gap-3 py-8 sm:flex-row sm:items-center">
          <p className="text-xs leading-relaxed text-muted">
            Tidak menemukan yang kamu cari? Hubungi kami untuk rekomendasi seller atau spesies yang sesuai.
          </p>
          <Link to="/care" className="text-xs font-semibold text-forest transition hover:text-moss">
            Baca panduan sebelum membeli
          </Link>
        </div>
      </div>
    </div>
  )
}
