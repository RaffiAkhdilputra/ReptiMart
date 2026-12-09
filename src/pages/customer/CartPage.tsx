import { Link } from 'react-router-dom'
import { ArrowRight, BadgeCheck, ShieldCheck, ShoppingBag, Store, Trash2 } from 'lucide-react'
import { useCartLines } from '../../store/selectors'
import { useAppStore } from '../../store/useAppStore'
import { EmptyState } from '../../components/common/EmptyState'
import { Breadcrumbs } from '../../components/common/SectionHeading'
import { QuantityStepper } from '../../components/cart/QuantityStepper'
import { SafeImage } from '../../components/common/SafeImage'
import { formatIDR } from '../../lib/format'

export function CartPage() {
  const lines = useCartLines()
  const sellers = useAppStore((state) => state.sellers)
  const categories = useAppStore((state) => state.categories)
  const updateCartQty = useAppStore((state) => state.updateCartQty)
  const removeFromCart = useAppStore((state) => state.removeFromCart)
  const pushToast = useAppStore((state) => state.pushToast)

  const subtotal = lines.reduce((sum, line) => sum + line.subtotal, 0)
  const sellerIds = [...new Set(lines.map((line) => line.product.sellerId))]
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0)

  function handleQuantity(productId: string, quantity: number) {
    const result = updateCartQty(productId, quantity)
    if (!result.ok) pushToast('error', 'Jumlah tidak dapat diubah', result.error)
  }

  function handleRemove(productId: string, name: string) {
    removeFromCart(productId)
    pushToast('info', 'Produk dihapus', `${name} dikeluarkan dari keranjang.`)
  }

  return (
    <div>
      <div className="border-b border-line/70 bg-white/40">
        <div className="container-page py-7 sm:py-9">
          <Breadcrumbs items={[{ label: 'Beranda', to: '/' }, { label: 'Keranjang' }]} />
          <div className="mt-3 flex items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-[30px] font-semibold tracking-tight text-forest-deep sm:text-[38px]">
                Keranjang belanja
              </h1>
              <p className="mt-1.5 text-sm text-muted">
                {itemCount > 0
                  ? `${itemCount} item dari ${sellerIds.length} toko terverifikasi.`
                  : 'Produk yang kamu tambahkan akan muncul di sini.'}
              </p>
            </div>
            {lines.length > 0 && (
              <Link to="/shop" className="hidden text-xs font-semibold text-forest sm:inline-flex">
                Lanjut belanja
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="container-page py-8 sm:py-10">
        {lines.length === 0 ? (
          <EmptyState
            icon={<ShoppingBag className="h-6 w-6" />}
            title="Keranjangmu masih kosong"
            message="Mulai dari reptil pilihan breeder, pakan, atau kandang yang sesuai. Semua produk berasal dari seller terverifikasi."
            action={
              <Link to="/shop" className="btn-primary">
                Jelajahi katalog <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
            <div className="space-y-3">
              {lines.map(({ product, quantity, subtotal: lineTotal }) => {
                const seller = sellers.find((candidate) => candidate.id === product.sellerId)
                const category = categories.find((candidate) => candidate.id === product.categoryId)
                return (
                  <article
                    key={product.id}
                    className="rounded-[20px] border border-line bg-white p-3 shadow-soft sm:p-4"
                  >
                    <div className="flex gap-3.5 sm:gap-4">
                      <Link to={`/product/${product.slug}`} className="shrink-0">
                        <SafeImage
                          src={product.images[0]}
                          alt={product.name}
                          className="h-[88px] w-[88px] rounded-xl sm:h-[112px] sm:w-[112px]"
                        />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-[10px] font-semibold text-moss">{category?.name}</p>
                            <Link to={`/product/${product.slug}`}>
                              <h2 className="mt-0.5 line-clamp-2 font-display text-[15px] font-semibold leading-snug text-ink transition hover:text-forest sm:text-base">
                                {product.name}
                              </h2>
                            </Link>
                            <p className="mt-1 flex items-center gap-1 text-[10.5px] text-muted">
                              <Store className="h-3 w-3" /> {seller?.storeName}
                              {seller?.status === 'approved' && <BadgeCheck className="h-3 w-3 text-moss" />}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemove(product.id, product.name)}
                            className="rounded-full p-2 text-muted transition hover:bg-red-50 hover:text-red-600"
                            aria-label={`Hapus ${product.name} dari keranjang`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-3">
                          <div className="flex items-center gap-3">
                            <QuantityStepper
                              size="sm"
                              value={quantity}
                              onChange={(value) => handleQuantity(product.id, value)}
                              max={product.stock}
                            />
                            <span className="text-[10.5px] text-muted">Stok {product.stock}</span>
                          </div>
                          <div className="text-right">
                            <p className="text-[10px] text-muted">{formatIDR(product.price)} / unit</p>
                            <p className="font-display text-base font-bold text-forest">{formatIDR(lineTotal)}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                )
              })}

              <div className="flex items-center justify-between rounded-2xl border border-line bg-white/60 px-4 py-3">
                <div className="flex items-center gap-2 text-[11px] text-muted">
                  <ShieldCheck className="h-4 w-4 text-moss" />
                  Pembayaran diverifikasi admin sebelum pesanan diproses.
                </div>
                <Link to="/shop" className="shrink-0 text-[11px] font-semibold text-forest">
                  Tambah produk
                </Link>
              </div>
            </div>

            <aside className="lg:sticky lg:top-[88px]">
              <div className="rounded-[22px] border border-line bg-white p-5 shadow-soft">
                <h2 className="font-display text-lg font-semibold text-ink">Ringkasan pesanan</h2>
                <div className="mt-4 space-y-2.5 text-xs">
                  <div className="flex justify-between gap-3 text-muted">
                    <span>Subtotal ({itemCount} item)</span>
                    <span className="font-medium text-ink">{formatIDR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between gap-3 text-muted">
                    <span>Pengiriman</span>
                    <span className="text-right text-[11px] leading-tight">Dikoordinasikan admin</span>
                  </div>
                  <div className="flex justify-between gap-3 text-muted">
                    <span>Biaya layanan</span>
                    <span className="font-medium text-ink">Gratis</span>
                  </div>
                </div>
                <div className="mt-4 flex items-end justify-between border-t border-line pt-4">
                  <span className="text-xs font-semibold text-ink">Total pesanan</span>
                  <span className="font-display text-2xl font-bold text-forest">{formatIDR(subtotal)}</span>
                </div>
                <Link to="/checkout" className="btn-primary btn-lg mt-5 w-full">
                  Lanjut ke checkout <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/shop" className="btn-secondary mt-2 w-full">
                  Lanjut belanja
                </Link>
                <div className="mt-4 rounded-xl bg-sand-light/60 p-3">
                  <p className="text-[10.5px] leading-relaxed text-ink/70">
                    Pesanan dari beberapa toko tetap dibayar dalam satu transaksi. Admin akan
                    mengoordinasikan pengiriman masing-masing seller setelah pembayaran terverifikasi.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  )
}
