import { Link } from 'react-router-dom'
import { BadgeCheck, ShoppingBag, Store } from 'lucide-react'
import type { Product } from '../../types'
import { useAppStore } from '../../store/useAppStore'
import { formatIDR, cn } from '../../lib/format'
import { SafeImage } from '../common/SafeImage'

interface ProductCardProps {
  product: Product
  layout?: 'grid' | 'list'
}

export function ProductCard({ product, layout = 'grid' }: ProductCardProps) {
  const seller = useAppStore((state) => state.sellers.find((item) => item.id === product.sellerId))
  const category = useAppStore((state) => state.categories.find((item) => item.id === product.categoryId))
  const addToCart = useAppStore((state) => state.addToCart)
  const pushToast = useAppStore((state) => state.pushToast)
  const soldOut = product.stock <= 0

  function handleAdd() {
    const result = addToCart(product.id, 1)
    if (result.ok) {
      pushToast('success', 'Ditambahkan ke keranjang', `${product.name} · 1 unit`)
    } else {
      pushToast('error', 'Tidak dapat menambahkan', result.error)
    }
  }

  if (layout === 'list') {
    return (
      <article className="group card flex flex-col overflow-hidden sm:flex-row">
        <Link to={`/product/${product.slug}`} className="relative block shrink-0 sm:w-[220px]">
          <SafeImage
            src={product.images[0]}
            alt={product.name}
            className="aspect-[16/10] h-full w-full sm:aspect-auto sm:min-h-[190px]"
            imgClassName="transition duration-500 group-hover:scale-[1.04]"
          />
          {product.reptile && (
            <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10.5px] font-semibold text-forest shadow-sm">
              {product.reptile.morph}
            </span>
          )}
        </Link>
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="font-semibold text-moss">{category?.name ?? 'Produk'}</span>
              <span className="text-muted">{soldOut ? 'Stok habis' : `Stok ${product.stock}`}</span>
            </div>
            <Link to={`/product/${product.slug}`}>
              <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug text-ink transition group-hover:text-forest">
                {product.name}
              </h3>
            </Link>
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">{product.description}</p>
            <div className="mt-2 flex items-center gap-1.5 text-[11px] text-muted">
              <Store className="h-3 w-3" />
              <span>{seller?.storeName ?? 'Penjual'}</span>
              {seller?.status === 'approved' && <BadgeCheck className="h-3 w-3 text-moss" />}
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-display text-xl font-bold text-forest">{formatIDR(product.price)}</p>
            <div className="flex items-center gap-2">
              <Link to={`/product/${product.slug}`} className="btn-secondary btn-sm">
                Lihat detail
              </Link>
              <button type="button" onClick={handleAdd} disabled={soldOut} className="btn-primary btn-sm">
                <ShoppingBag className="h-3.5 w-3.5" /> Tambah
              </button>
            </div>
          </div>
        </div>
      </article>
    )
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-[20px] border border-line bg-white shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <Link to={`/product/${product.slug}`} className="relative block overflow-hidden">
        <SafeImage
          src={product.images[0]}
          alt={product.name}
          className="aspect-[4/3] w-full"
          imgClassName="transition duration-500 group-hover:scale-[1.05]"
        />
        <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold text-forest shadow-sm backdrop-blur-sm">
          {category?.name ?? 'Produk'}
        </span>
        {soldOut ? (
          <span className="absolute right-2.5 top-2.5 rounded-full bg-forest-deep/85 px-2.5 py-1 text-[10px] font-semibold text-cream">
            Stok habis
          </span>
        ) : product.stock <= 3 ? (
          <span className="absolute right-2.5 top-2.5 rounded-full bg-sand/95 px-2.5 py-1 text-[10px] font-semibold text-forest-deep">
            Sisa {product.stock}
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <div className="flex items-center gap-1.5 text-[10.5px] text-muted">
          <Store className="h-3 w-3 shrink-0" />
          <span className="truncate">{seller?.storeName ?? 'Penjual'}</span>
          {seller?.status === 'approved' && <BadgeCheck className="h-3 w-3 shrink-0 text-moss" />}
        </div>
        <Link to={`/product/${product.slug}`} className="mt-1">
          <h3 className="line-clamp-2 font-display text-[15px] font-semibold leading-snug text-ink transition group-hover:text-forest sm:text-base">
            {product.name}
          </h3>
        </Link>
        {product.reptile && (
          <p className="mt-0.5 text-[10.5px] text-muted">
            {product.reptile.gender} · {product.reptile.age}
          </p>
        )}

        <div className="mt-auto flex items-end justify-between gap-1.5 pt-3">
          <div>
            <p className="font-display text-[17px] font-bold leading-none text-forest sm:text-lg">
              {formatIDR(product.price)}
            </p>
            <p className="mt-1 text-[10px] text-muted">{soldOut ? 'Tidak tersedia' : `Stok ${product.stock}`}</p>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            disabled={soldOut}
            aria-label={`Tambahkan ${product.name} ke keranjang`}
            title="Tambah ke keranjang"
            className={cn(
              'flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition',
              soldOut
                ? 'cursor-not-allowed bg-stone-100 text-muted'
                : 'bg-forest text-cream hover:bg-forest-deep',
            )}
          >
            <ShoppingBag className="h-4 w-4" />
          </button>
        </div>
        <Link
          to={`/product/${product.slug}`}
          className="mt-2.5 border-t border-line pt-2 text-center text-[10.5px] font-medium text-muted transition hover:text-forest"
        >
          Lihat detail produk
        </Link>
      </div>
    </article>
  )
}
