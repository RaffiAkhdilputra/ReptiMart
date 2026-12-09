import { Check, RotateCcw } from 'lucide-react'
import type { ProductCategory } from '../../types'
import { cn } from '../../lib/format'
import { formatNumber } from '../../lib/format'

export const priceRanges = [
  { value: 'all', label: 'Semua harga' },
  { value: 'under-100', label: 'Di bawah Rp 100 rb' },
  { value: '100-500', label: 'Rp 100 rb – 500 rb' },
  { value: '500-1500', label: 'Rp 500 rb – 1,5 jt' },
  { value: 'above-1500', label: 'Di atas Rp 1,5 jt' },
]

interface FilterSidebarProps {
  categories: ProductCategory[]
  categoryCounts: Record<string, number>
  selectedCategories: string[]
  onToggleCategory: (id: string) => void
  speciesOptions: string[]
  selectedSpecies: string
  onSpeciesChange: (value: string) => void
  morphOptions: string[]
  selectedMorph: string
  onMorphChange: (value: string) => void
  priceRange: string
  onPriceRangeChange: (value: string) => void
  availableOnly: boolean
  onAvailableOnlyChange: (value: boolean) => void
  onClear: () => void
  resultCount: number
  hasFilters: boolean
}

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-line py-5 first:border-t-0 first:pt-0">
      <h3 className="mb-3 text-[12.5px] font-semibold text-ink">{title}</h3>
      {children}
    </div>
  )
}

function CheckboxRow({
  checked,
  label,
  count,
  onClick,
}: {
  checked: boolean
  label: string
  count?: number
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center gap-2.5 rounded-lg py-1.5 text-left transition"
      aria-pressed={checked}
    >
      <span
        className={cn(
          'flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border transition',
          checked ? 'border-forest bg-forest text-cream' : 'border-line bg-white group-hover:border-sage',
        )}
      >
        {checked && <Check className="h-3 w-3" />}
      </span>
      <span className={cn('flex-1 text-[12.5px]', checked ? 'font-semibold text-forest' : 'text-ink/75')}>
        {label}
      </span>
      {count !== undefined && (
        <span className="text-[11px] tabular-nums text-muted/70">{formatNumber(count)}</span>
      )}
    </button>
  )
}

export function FilterSidebar({
  categories,
  categoryCounts,
  selectedCategories,
  onToggleCategory,
  speciesOptions,
  selectedSpecies,
  onSpeciesChange,
  morphOptions,
  selectedMorph,
  onMorphChange,
  priceRange,
  onPriceRangeChange,
  availableOnly,
  onAvailableOnlyChange,
  onClear,
  resultCount,
  hasFilters,
}: FilterSidebarProps) {
  return (
    <div className="rounded-card border border-line bg-white p-5 shadow-soft">
      <div className="mb-5 flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">Filter</h2>
          <p className="mt-0.5 text-[11px] text-muted">{resultCount} produk cocok</p>
        </div>
        {hasFilters && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-moss transition hover:text-forest"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        )}
      </div>

      <FilterSection title="Kategori">
        <div className="space-y-0.5">
          {categories.map((category) => (
            <CheckboxRow
              key={category.id}
              checked={selectedCategories.includes(category.id)}
              label={category.name}
              count={categoryCounts[category.id] ?? 0}
              onClick={() => onToggleCategory(category.id)}
            />
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Rentang harga">
        <div className="space-y-0.5">
          {priceRanges.map((range) => (
            <button
              key={range.value}
              type="button"
              onClick={() => onPriceRangeChange(range.value)}
              className={cn(
                'flex w-full items-center gap-2 rounded-lg py-1.5 text-left text-[12.5px] transition',
                priceRange === range.value ? 'font-semibold text-forest' : 'text-ink/75 hover:text-forest',
              )}
            >
              <span
                className={cn(
                  'flex h-4 w-4 items-center justify-center rounded-full border',
                  priceRange === range.value ? 'border-forest' : 'border-line',
                )}
              >
                {priceRange === range.value && <span className="h-2 w-2 rounded-full bg-forest" />}
              </span>
              {range.label}
            </button>
          ))}
        </div>
      </FilterSection>

      {speciesOptions.length > 0 && (
        <FilterSection title="Spesies reptil">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => onSpeciesChange('all')}
              className={cn('chip px-2.5 py-1 text-[11px]', selectedSpecies === 'all' && 'chip-active')}
            >
              Semua
            </button>
            {speciesOptions.map((species) => (
              <button
                key={species}
                type="button"
                onClick={() => onSpeciesChange(selectedSpecies === species ? 'all' : species)}
                className={cn(
                  'chip px-2.5 py-1 text-[11px]',
                  selectedSpecies === species && 'chip-active',
                )}
              >
                {species}
              </button>
            ))}
          </div>
        </FilterSection>
      )}

      {morphOptions.length > 0 && (
        <FilterSection title="Morf">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => onMorphChange('all')}
              className={cn('chip px-2.5 py-1 text-[11px]', selectedMorph === 'all' && 'chip-active')}
            >
              Semua
            </button>
            {morphOptions.map((morph) => (
              <button
                key={morph}
                type="button"
                onClick={() => onMorphChange(selectedMorph === morph ? 'all' : morph)}
                className={cn('chip px-2.5 py-1 text-[11px]', selectedMorph === morph && 'chip-active')}
              >
                {morph}
              </button>
            ))}
          </div>
        </FilterSection>
      )}

      <FilterSection title="Ketersediaan">
        <label className="flex cursor-pointer items-center justify-between gap-3">
          <span className="text-[12.5px] text-ink/75">Hanya produk tersedia</span>
          <button
            type="button"
            role="switch"
            aria-checked={availableOnly}
            onClick={() => onAvailableOnlyChange(!availableOnly)}
            className={cn(
              'relative h-6 w-11 shrink-0 rounded-full transition',
              availableOnly ? 'bg-forest' : 'bg-line',
            )}
          >
            <span
              className={cn(
                'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-all',
                availableOnly ? 'left-[22px]' : 'left-0.5',
              )}
            />
          </button>
        </label>
      </FilterSection>
    </div>
  )
}
