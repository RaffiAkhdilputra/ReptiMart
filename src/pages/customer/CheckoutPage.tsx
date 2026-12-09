import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  CheckCircle2,
  Info,
  MapPin,
  QrCode,
  ShoppingBag,
  Truck,
} from 'lucide-react'
import { useCartLines, useCurrentUser } from '../../store/selectors'
import { useAppStore } from '../../store/useAppStore'
import { EmptyState } from '../../components/common/EmptyState'
import { Breadcrumbs } from '../../components/common/SectionHeading'
import { Field, Input, Textarea } from '../../components/forms/Field'
import { SafeImage } from '../../components/common/SafeImage'
import { demoBank } from '../../lib/constants'
import { formatIDR } from '../../lib/format'
import type { PaymentMethod, ShippingInfo } from '../../types'

const steps = ['Pengiriman', 'Ringkasan', 'Pembayaran']

export function CheckoutPage() {
  const navigate = useNavigate()
  const user = useCurrentUser()
  const lines = useCartLines()
  const placeOrder = useAppStore((state) => state.placeOrder)
  const pushToast = useAppStore((state) => state.pushToast)
  const [step, setStep] = useState(0)
  const [method, setMethod] = useState<PaymentMethod>('bank_transfer')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [shipping, setShipping] = useState<ShippingInfo>({
    recipient: user?.name ?? '',
    phone: user?.phone ?? '',
    address: user?.address ?? '',
    city: user?.city ?? '',
    postalCode: '',
    notes: '',
  })

  useEffect(() => {
    if (user) {
      setShipping((current) => ({
        ...current,
        recipient: current.recipient || user.name,
        phone: current.phone || user.phone,
        address: current.address || user.address || '',
        city: current.city || user.city || '',
      }))
    }
  }, [user])

  const subtotal = lines.reduce((sum, line) => sum + line.subtotal, 0)
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0)
  const sellerCount = new Set(lines.map((line) => line.product.sellerId)).size

  function updateShipping(key: keyof ShippingInfo, value: string) {
    setShipping((current) => ({ ...current, [key]: value }))
  }

  function validateShipping() {
    const nextErrors: Record<string, string> = {}
    if (!shipping.recipient.trim()) nextErrors.recipient = 'Nama penerima wajib diisi.'
    if (!shipping.phone.trim()) nextErrors.phone = 'Nomor telepon wajib diisi.'
    else if (shipping.phone.replace(/\D/g, '').length < 9) nextErrors.phone = 'Nomor telepon terlalu pendek.'
    if (!shipping.address.trim()) nextErrors.address = 'Alamat lengkap wajib diisi.'
    else if (shipping.address.trim().length < 15) nextErrors.address = 'Alamat terlalu singkat. Sertakan jalan dan nomor.'
    if (!shipping.city.trim()) nextErrors.city = 'Kota wajib diisi.'
    if (!shipping.postalCode.trim()) nextErrors.postalCode = 'Kode pos wajib diisi.'
    else if (!/^\d{5}$/.test(shipping.postalCode)) nextErrors.postalCode = 'Kode pos terdiri dari 5 angka.'
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  function next() {
    if (step === 0 && !validateShipping()) return
    if (step === 2) {
      handlePlaceOrder()
      return
    }
    setStep((current) => Math.min(2, current + 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handlePlaceOrder() {
    setBusy(true)
    const result = placeOrder(shipping, method)
    if (!result.ok || !result.orderId) {
      pushToast('error', 'Pesanan gagal dibuat', result.error)
      setBusy(false)
      return
    }
    pushToast('success', 'Pesanan berhasil dibuat', 'Selesaikan pembayaran sebelum batas waktu yang disepakati.')
    navigate(`/payment/${result.orderId}`)
  }

  if (lines.length === 0) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" />}
          title="Tidak ada produk untuk di-checkout"
          message="Tambahkan produk ke keranjang terlebih dahulu, lalu kembali ke halaman ini."
          action={
            <Link to="/shop" className="btn-primary">
              Jelajahi katalog
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div>
      <div className="border-b border-line/70 bg-white/40">
        <div className="container-page py-7 sm:py-9">
          <Breadcrumbs
            items={[
              { label: 'Beranda', to: '/' },
              { label: 'Keranjang', to: '/cart' },
              { label: 'Checkout' },
            ]}
          />
          <h1 className="mt-3 font-display text-[30px] font-semibold tracking-tight text-forest-deep sm:text-[38px]">
            Checkout
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Selesaikan pesanan dalam tiga langkah. Pembayaran diverifikasi manual oleh admin.
          </p>
        </div>
      </div>

      <div className="container-page py-8 sm:py-10">
        <div className="mb-7 flex items-center gap-2 sm:gap-4">
          {steps.map((label, index) => {
            const isDone = index < step
            const isCurrent = index === step
            return (
              <div key={label} className="flex flex-1 items-center gap-2">
                <span
                  className={
                    isDone || isCurrent
                      ? 'flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest text-[11px] font-bold text-cream'
                      : 'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line bg-white text-[11px] font-bold text-muted'
                  }
                >
                  {isDone ? <Check className="h-3.5 w-3.5" /> : index + 1}
                </span>
                <span
                  className={
                    isCurrent
                      ? 'hidden text-[11.5px] font-semibold text-forest sm:block'
                      : 'hidden text-[11.5px] text-muted sm:block'
                  }
                >
                  {label}
                </span>
                {index < steps.length - 1 && (
                  <span className={isDone ? 'h-px flex-1 bg-forest' : 'h-px flex-1 bg-line'} />
                )}
              </div>
            )
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
          <div className="rounded-[22px] border border-line bg-white p-5 shadow-soft sm:p-6">
            {step === 0 && (
              <div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4.5 w-4.5 text-moss" />
                  <h2 className="font-display text-xl font-semibold text-ink">Alamat pengiriman</h2>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Isi data penerima dengan benar. Admin dan seller akan menghubungi nomor ini untuk
                  koordinasi pengiriman.
                </p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <Field label="Nama penerima" htmlFor="recipient" error={errors.recipient} required>
                    <Input
                      id="recipient"
                      value={shipping.recipient}
                      onChange={(event) => updateShipping('recipient', event.target.value)}
                      placeholder="Nama lengkap"
                      invalid={Boolean(errors.recipient)}
                    />
                  </Field>
                  <Field label="Nomor telepon / WhatsApp" htmlFor="checkout-phone" error={errors.phone} required>
                    <Input
                      id="checkout-phone"
                      value={shipping.phone}
                      onChange={(event) => updateShipping('phone', event.target.value)}
                      placeholder="08xx-xxxx-xxxx"
                      invalid={Boolean(errors.phone)}
                    />
                  </Field>
                </div>
                <Field
                  label="Alamat lengkap"
                  htmlFor="address"
                  error={errors.address}
                  hint="Sertakan nama jalan, nomor rumah, RT/RW, dan kelurahan."
                  required
                  className="mt-4"
                >
                  <Textarea
                    id="address"
                    value={shipping.address}
                    onChange={(event) => updateShipping('address', event.target.value)}
                    placeholder="Jl. Contoh No. 123, RT 04/RW 02, Kelurahan..."
                    invalid={Boolean(errors.address)}
                    rows={3}
                  />
                </Field>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field label="Kota / kabupaten" htmlFor="city" error={errors.city} required>
                    <Input
                      id="city"
                      value={shipping.city}
                      onChange={(event) => updateShipping('city', event.target.value)}
                      placeholder="Contoh: Bandung"
                      invalid={Boolean(errors.city)}
                    />
                  </Field>
                  <Field label="Kode pos" htmlFor="postalCode" error={errors.postalCode} required>
                    <Input
                      id="postalCode"
                      value={shipping.postalCode}
                      onChange={(event) => updateShipping('postalCode', event.target.value)}
                      placeholder="40131"
                      inputMode="numeric"
                      maxLength={5}
                      invalid={Boolean(errors.postalCode)}
                    />
                  </Field>
                </div>
                <Field
                  label="Catatan untuk seller (opsional)"
                  htmlFor="notes"
                  hint="Contoh: rumah pagar hijau, hubungi sebelum mengirim."
                  className="mt-4"
                >
                  <Textarea
                    id="notes"
                    value={shipping.notes}
                    onChange={(event) => updateShipping('notes', event.target.value)}
                    placeholder="Tambahkan informasi yang membantu pengiriman."
                    rows={2}
                  />
                </Field>
                <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-sage-pale/50 p-3.5">
                  <Truck className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                  <p className="text-[11px] leading-relaxed text-forest/80">
                    Pengiriman reptil hidup tidak menggunakan ekspedisi otomatis. Admin akan
                    mengoordinasikan jadwal dan kurir khusus setelah pembayaran terverifikasi.
                  </p>
                </div>
              </div>
            )}

            {step === 1 && (
              <div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4.5 w-4.5 text-moss" />
                  <h2 className="font-display text-xl font-semibold text-ink">Periksa pesananmu</h2>
                </div>
                <p className="mt-1 text-xs text-muted">Produk dari {sellerCount} toko akan diproses setelah pembayaran.</p>
                <div className="mt-5 space-y-3">
                  {lines.map(({ product, quantity, subtotal }) => (
                    <div key={product.id} className="flex items-center gap-3 rounded-xl border border-line p-3">
                      <SafeImage src={product.images[0]} alt={product.name} className="h-14 w-14 shrink-0 rounded-lg" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-ink">{product.name}</p>
                        <p className="mt-0.5 text-[10.5px] text-muted">
                          {quantity} × {formatIDR(product.price)}
                        </p>
                      </div>
                      <p className="text-xs font-semibold text-forest">{formatIDR(subtotal)}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-5 rounded-xl border border-line bg-cream/60 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[10.5px] font-semibold text-muted">Dikirim kepada</p>
                      <p className="mt-1 text-sm font-semibold text-ink">{shipping.recipient}</p>
                      <p className="mt-0.5 text-[11px] text-muted">{shipping.phone}</p>
                      <p className="mt-1 max-w-md text-[11px] leading-relaxed text-muted">
                        {shipping.address}, {shipping.city} {shipping.postalCode}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(0)}
                      className="shrink-0 text-[11px] font-semibold text-forest"
                    >
                      Ubah
                    </button>
                  </div>
                  {shipping.notes && (
                    <p className="mt-3 border-t border-line pt-2 text-[10.5px] text-muted">
                      Catatan: {shipping.notes}
                    </p>
                  )}
                </div>
                <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-sand-light/60 p-3.5">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                  <p className="text-[11px] leading-relaxed text-ink/70">
                    Biaya pengiriman tidak dihitung otomatis. Admin akan mengonfirmasi opsi pengiriman
                    melalui WhatsApp sebelum barang dikirim.
                  </p>
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <div className="flex items-center gap-2">
                  <Banknote className="h-4.5 w-4.5 text-moss" />
                  <h2 className="font-display text-xl font-semibold text-ink">Metode pembayaran</h2>
                </div>
                <p className="mt-1 text-xs text-muted">
                  Pilih metode demo. Bukti pembayaran diunggah pada langkah berikutnya.
                </p>
                <div className="mt-5 space-y-3">
                  {[
                    {
                      value: 'bank_transfer' as const,
                      icon: Banknote,
                      title: 'Transfer bank',
                      text: `BCA ${demoBank.account} a.n. ${demoBank.holder}`,
                    },
                    {
                      value: 'qris' as const,
                      icon: QrCode,
                      title: 'QRIS',
                      text: 'Pindai kode QR demo, lalu unggah bukti pembayaran.',
                    },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setMethod(option.value)}
                      className={
                        method === option.value
                          ? 'flex w-full items-start gap-3 rounded-2xl border-2 border-forest bg-sage-pale/40 p-4 text-left'
                          : 'flex w-full items-start gap-3 rounded-2xl border border-line bg-white p-4 text-left transition hover:border-sage'
                      }
                    >
                      <span
                        className={
                          method === option.value
                            ? 'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest text-cream'
                            : 'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sage-pale text-forest'
                        }
                      >
                        <option.icon className="h-4 w-4" />
                      </span>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-ink">{option.title}</p>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-muted">{option.text}</p>
                      </div>
                      <span
                        className={
                          method === option.value
                            ? 'mt-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-forest'
                            : 'mt-1 h-4 w-4 rounded-full border border-line'
                        }
                      >
                        {method === option.value && <span className="h-2 w-2 rounded-full bg-forest" />}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5">
                  <p className="text-[11px] leading-relaxed text-amber-800">
                    Ini adalah pembayaran demo. Jangan mentransfer uang nyata ke rekening yang tercantum.
                    Setelah pesanan dibuat, kamu akan diarahkan ke halaman pembayaran untuk mengunggah bukti.
                  </p>
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2 border-t border-line pt-5 sm:flex-row sm:justify-between">
              {step === 0 ? (
                <Link to="/cart" className="btn-secondary">
                  <ArrowLeft className="h-4 w-4" /> Kembali ke keranjang
                </Link>
              ) : (
                <button type="button" onClick={() => setStep((current) => current - 1)} className="btn-secondary">
                  <ArrowLeft className="h-4 w-4" /> Sebelumnya
                </button>
              )}
              <button type="button" onClick={next} disabled={busy} className="btn-primary">
                {busy ? 'Membuat pesanan...' : step === 2 ? 'Buat pesanan' : 'Lanjutkan'}
                {!busy && <ArrowRight className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <aside className="lg:sticky lg:top-[88px]">
            <div className="rounded-[22px] border border-line bg-white p-5 shadow-soft">
              <h2 className="font-display text-lg font-semibold text-ink">Pesananmu</h2>
              <div className="mt-3 max-h-[230px] space-y-2 overflow-y-auto pr-1">
                {lines.map(({ product, quantity, subtotal }) => (
                  <div key={product.id} className="flex items-center gap-2.5">
                    <SafeImage src={product.images[0]} alt={product.name} className="h-10 w-10 shrink-0 rounded-lg" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-medium text-ink">{product.name}</p>
                      <p className="text-[9.5px] text-muted">{quantity} item</p>
                    </div>
                    <p className="text-[10.5px] font-semibold text-ink">{formatIDR(subtotal)}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 space-y-2 border-t border-line pt-4 text-[11px]">
                <div className="flex justify-between text-muted">
                  <span>Subtotal ({itemCount} item)</span>
                  <span className="font-medium text-ink">{formatIDR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Pengiriman</span>
                  <span>Dikoordinasikan</span>
                </div>
              </div>
              <div className="mt-3 flex items-end justify-between border-t border-line pt-3.5">
                <span className="text-xs font-semibold text-ink">Total</span>
                <span className="font-display text-2xl font-bold text-forest">{formatIDR(subtotal)}</span>
              </div>
              <p className="mt-3 text-[10px] leading-relaxed text-muted">
                Dengan membuat pesanan, kamu menyetujui koordinasi pengiriman oleh admin dan seller.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
