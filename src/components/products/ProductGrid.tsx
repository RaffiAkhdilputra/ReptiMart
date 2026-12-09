import type { Product } from '../../types'
import { ProductCard } from './ProductCard'
import { cn } from '../../lib/format'

interface ProductGridProps {
  products: Product[]
  view?: 'grid' | 'list'
  className?: string
}

export function ProductGrid({ products, view = 'grid', className }: ProductGridProps) {
  return (
    <div
      className={cn(
        view === 'list'
          ? 'flex flex-col gap-4'
          : 'grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4',
        className,
      )}
    >
      {products.map((product) => (
        <ProductCard key={product.id} product={product} layout={view} />
      ))}
    </div>
  )
}
