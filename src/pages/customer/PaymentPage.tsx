import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  Banknote,
  CheckCircle2,
  Clock,
  Copy,
  QrCode,
  ReceiptText,
  ShieldCheck,
} from 'lucide-react'
import { useCurrentUser } from '../../store/selectors'
import { useAppStore } from '../../store/useAppStore'
import { EmptyState } from '../../components/common/EmptyState'
import { Breadcrumbs } from '../../components/common/SectionHeading'
import { ImageUpload } from '../../components/forms/ImageUpload'
import { Field, Input } from '../../components/forms/Field'
import { SafeImage } from '../../components/common/SafeImage'
import { PaymentStatusBadge } from '../../components/common/StatusBadge'
import { buildQrisDemo, buildProofDemo } from '../../lib/image'
import { demoBank, paymentMethodLabels } from '../../lib/constants'
import { formatDateTime, formatIDR } from '../../lib/format'

export function PaymentPage() {
  const { orderId } = useParams()
  const user = useCurrentUser()
  const orders = useAppStore((state) => state.orders)
  const submitPayment = useAppStore((state) => state.submitPayment)
  const pushToast = useAppStore((state) => state.pushToast)
  const order = orders.find((candidate) => candidate.id === orderId)

  const [proof, setProof] = useState('')
  const [senderName, setSenderName] = useState(user?.name ?? '')
  const [senderBank, setSenderBank] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [copied, setCopied] = useState(false)

  if (!order || order.customerId !== user?.id) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={<ReceiptText className="h-6 w-6" />}
          title="Pesanan tidak ditemukan"
          message="Pesanan ini tidak tersedia untuk akunmu. Periksa kembali daftar pesanan di akun yang benar."
          action={
            <Link to="/orders" className="btn-primary">
              Lihat pesanan saya
            </Link>
          }
        />
      </div>
    )
  }

  const isPaid = order.payment.status === 'paid'
  const isAwaiting = order.payment.status === 'awaiting_verification'
  const isRejected = order.payment.status === 'rejected'
  const showForm = !isPaid && !isAwaiting

  function copyAccount() {
    void navigator.clipboard
      .writeText(demoBank.account.replace(/\s/g, ''))
      .then(() => {
        setCopied(true)
        pushToast('success', 'Nomor rekening disalin', 'Gunakan nominal yang sesuai saat transfer.')
        window.setTimeout(() => setCopied(false), 2000)
      })
      .catch(() => pushToast('error', 'Gagal menyalin', 'Salin nomor rekening secara manual.'))
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!order) return
    const nextErrors: Record<string, string> = {}
    if (!proof) nextErrors.proof = 'Bukti pembayaran wajib diunggah.'
    if (!senderName.trim()) nextErrors.senderName = 'Nama pengirim wajib diisi.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    const result = submitPayment(order.id, proof, senderName, senderBank)
    if (!result.ok) {
      pushToast('error', 'Gagal mengirim bukti', result.error)
      return
    }
    pushToast('success', 'Bukti pembayaran terkirim', 'Admin akan memverifikasi pembayaranmu.')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div>
      <div className="border-b border-line/70 bg-white/40">
        <div className="container-page py-7 sm:py-9">
          <Breadcrumbs
            items={[
              { label: 'Beranda', to: '/' },
              { label: 'Pesanan saya', to: '/orders' },
              { label: 'Pembayaran' },
            ]}
          />
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="font-display text-[30px] font-semibold tracking-tight text-forest-deep sm:text-[38px]">
                {isPaid ? 'Pembayaran berhasil' : isAwaiting ? 'Menunggu verifikasi' : 'Selesaikan pembayaran'}
              </h1>
              <p className="mt-1.5 text-sm text-muted">
                Pesanan <span className="font-semibold text-ink">{order.id}</span> · {formatDateTime(order.createdAt)}
              </p>
            </div>
            <PaymentStatusBadge status={order.payment.status} />
          </div>
        </div>
      </div>

      <div className="container-page py-8 sm:py-10">
        <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
          <div className="space-y-4">
            {isPaid && (
              <div className="rounded-[22px] border border-emerald-200 bg-emerald-50 p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <div>
                    <h2 className="font-display text-lg font-semibold text-emerald-900">Pembayaran terverifikasi</h2>
                    <p className="mt-1 text-xs leading-relaxed text-emerald-800/80">
                      Admin sudah memverifikasi pembayaran pada{' '}
                      {order.payment.verifiedAt ? formatDateTime(order.payment.verifiedAt) : 'waktu yang tercatat'}.
                      Pesanan akan diproses dan pengiriman dikoordinasikan lebih lanjut.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link to={`/orders/${order.id}`} className="btn-primary btn-sm">
                        Lihat detail pesanan
                      </Link>
                      <Link to="/shop" className="btn-secondary btn-sm">
                        Belanja lagi
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {isAwaiting && (
              <div className="rounded-[22px] border border-amber-200 bg-amber-50 p-5">
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                  <div>
                    <h2 className="font-display text-lg font-semibold text-amber-900">Bukti sedang diperiksa admin</h2>
                    <p className="mt-1 text-xs leading-relaxed text-amber-800/80">
                      Bukti pembayaranmu sudah diterima. Admin biasanya memverifikasi pada hari kerja.
                      Kamu akan melihat status berubah menjadi “Dibayar” di halaman pesanan.
                    </p>
                    <Link to={`/orders/${order.id}`} className="mt-3 inline-flex text-xs font-semibold text-amber-900 underline underline-offset-2">
                      Pantau status pesanan
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {isRejected && (
              <div className="rounded-[22px] border border-red-200 bg-red-50 p-5">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                  <div>
                    <h2 className="font-display text-lg font-semibold text-red-900">Bukti pembayaran ditolak</h2>
                    <p className="mt-1 text-xs leading-relaxed text-red-800/80">
                      {order.payment.rejectionReason ??
                        'Bukti pembayaran tidak sesuai. Silakan unggah bukti yang benar.'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {!isPaid && (
              <div className="rounded-[22px] border border-line bg-white p-5 shadow-soft sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-semibold text-ink">Instruksi pembayaran</h2>
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-800">Demo</span>
                </div>
                <p className="mt-1 text-xs text-muted">
                  Metode: <span className="font-semibold text-ink">{paymentMethodLabels[order.payment.method]}</span>.
                  Informasi di bawah hanya untuk demonstrasi.
                </p>

                {order.payment.method === 'bank_transfer' ? (
                  <div className="mt-4 rounded-2xl border border-line bg-cream/60 p-4">
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-forest">
                      <Banknote className="h-4 w-4" /> Transfer bank {demoBank.bank}
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-display text-xl font-bold tracking-wide text-ink">{demoBank.account}</p>
                        <p className="mt-0.5 text-[11px] text-muted">a.n. {demoBank.holder}</p>
                      </div>
                      <button type="button" onClick={copyAccount} className="btn-secondary btn-sm">
                        <Copy className="h-3.5 w-3.5" /> {copied ? 'Tersalin' : 'Salin'}
                      </button>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-xs">
                      <span className="text-muted">Nominal transfer</span>
                      <span className="font-display text-lg font-bold text-forest">{formatIDR(order.total)}</span>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 flex flex-col items-center rounded-2xl border border-line bg-cream/60 p-4">
                    <img
                      src={buildQrisDemo(order.id)}
                      alt="Kode QRIS demo"
                      className="h-[210px] w-[210px] rounded-xl border-8 border-white bg-white shadow-sm"
                    />
                    <p className="mt-3 text-[10.5px] font-semibold text-ink">QRIS demo · {order.id}</p>
                    <p className="mt-0.5 text-[10px] text-muted">Tidak dapat dipindai untuk pembayaran nyata</p>
                    <div className="mt-3 flex w-full items-center justify-between border-t border-line pt-3 text-xs">
                      <span className="text-muted">Nominal</span>
                      <span className="font-display text-lg font-bold text-forest">{formatIDR(order.total)}</span>
                    </div>
                  </div>
                )}

                <div className="mt-4 grid gap-2 text-[11px] leading-relaxed text-muted sm:grid-cols-3">
                  {[
                    ['1', 'Bayar sesuai nominal', 'Gunakan nominal tepat agar mudah diverifikasi.'],
                    ['2', 'Unggah bukti', 'Foto atau tangkapan layar yang jelas dan terbaca.'],
                    ['3', 'Tunggu verifikasi', 'Admin akan memeriksa bukti pembayaranmu.'],
                  ].map(([number, title, text]) => (
                    <div key={number} className="rounded-xl border border-line bg-white p-3">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sage-pale text-[10px] font-bold text-forest">
                        {number}
                      </span>
                      <p className="mt-2 text-[11px] font-semibold text-ink">{title}</p>
                      <p className="mt-0.5 text-[10px] text-muted">{text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {showForm && (
              <form onSubmit={handleSubmit} className="rounded-[22px] border border-line bg-white p-5 shadow-soft sm:p-6" noValidate>
                <h2 className="font-display text-xl font-semibold text-ink">
                  {isRejected ? 'Unggah bukti yang benar' : 'Konfirmasi pembayaran'}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Unggah bukti transfer atau tangkapan layar pembayaran QRIS. Pastikan nominal, tanggal, dan
                  nama pengirim terlihat jelas.
                </p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <Field label="Nama pengirim" htmlFor="senderName" error={errors.senderName} required>
                    <Input
                      id="senderName"
                      value={senderName}
                      onChange={(event) => setSenderName(event.target.value)}
                      placeholder="Nama pada rekening / aplikasi"
                      invalid={Boolean(errors.senderName)}
                    />
                  </Field>
                  <Field label="Bank / aplikasi pengirim (opsional)" htmlFor="senderBank">
                    <Input
                      id="senderBank"
                      value={senderBank}
                      onChange={(event) => setSenderBank(event.target.value)}
                      placeholder="Contoh: BCA, Mandiri, GoPay"
                    />
                  </Field>
                </div>
                <div className="mt-4">
                  <ImageUpload
                    label="Bukti pembayaran"
                    value={proof}
                    onChange={setProof}
                    aspect="wide"
                    hint="JPG, PNG, atau WebP. Maksimal 5 MB. Gambar akan diperkecil otomatis."
                    required
                  />
                  {errors.proof && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.proof}</p>}
                </div>
                <button type="submit" className="btn-primary mt-5 w-full sm:w-auto">
                  <ShieldCheck className="h-4 w-4" /> Kirim bukti pembayaran
                </button>
                <p className="mt-3 text-[10px] leading-relaxed text-muted">
                  Dengan mengirim, kamu menyatakan bukti ini valid. Pemalsuan bukti pembayaran bukan bagian
                  dari demo dan tidak akan diproses.
                </p>
              </form>
            )}

            {order.payment.proofImage && (
              <div className="rounded-[22px] border border-line bg-white p-5 shadow-soft">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-semibold text-ink">Bukti yang diunggah</h2>
                  <PaymentStatusBadge status={order.payment.status} />
                </div>
                <div className="mt-3 overflow-hidden rounded-xl border border-line">
                  <img
                    src={order.payment.proofImage ?? buildProofDemo(order.id, formatIDR(order.total), order.payment.method)}
                    alt="Bukti pembayaran"
                    className="max-h-[340px] w-full object-contain bg-cream"
                  />
                </div>
                <p className="mt-2 text-[10.5px] text-muted">
                  Diunggah {order.payment.submittedAt ? formatDateTime(order.payment.submittedAt) : 'belum tercatat'}
                  {order.payment.senderName ? ` oleh ${order.payment.senderName}` : ''}.
                </p>
              </div>
            )}

            <Link to="/orders" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-forest">
              <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke pesanan saya
            </Link>
          </div>

          <aside className="lg:sticky lg:top-[88px]">
            <div className="rounded-[22px] border border-line bg-white p-5 shadow-soft">
              <div className="flex items-center gap-2">
                <ReceiptText className="h-4 w-4 text-moss" />
                <h2 className="font-display text-lg font-semibold text-ink">Detail tagihan</h2>
              </div>
              <div className="mt-3 rounded-xl bg-cream/70 p-3 text-[11px]">
                <div className="flex justify-between gap-2">
                  <span className="text-muted">Nomor pesanan</span>
                  <span className="font-semibold text-ink">{order.id}</span>
                </div>
                <div className="mt-1.5 flex justify-between gap-2">
                  <span className="text-muted">Metode</span>
                  <span className="font-medium text-ink">{paymentMethodLabels[order.payment.method]}</span>
                </div>
                <div className="mt-1.5 flex justify-between gap-2">
                  <span className="text-muted">Status</span>
                  <PaymentStatusBadge status={order.payment.status} />
                </div>
              </div>
              <div className="mt-4 space-y-2.5 border-t border-line pt-4">
                {order.items.map((item) => (
                  <div key={item.productId} className="flex items-center gap-2.5">
                    <SafeImage src={item.image} alt={item.name} className="h-10 w-10 shrink-0 rounded-lg" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-medium text-ink">{item.name}</p>
                      <p className="text-[9.5px] text-muted">{item.quantity} unit</p>
                    </div>
                    <p className="text-[10.5px] font-semibold text-ink">{formatIDR(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex justify-between text-xs text-muted">
                <span>Subtotal</span>
                <span>{formatIDR(order.subtotal)}</span>
              </div>
              <div className="mt-1.5 flex justify-between text-xs text-muted">
                <span>Pengiriman</span>
                <span>Dikoordinasikan</span>
              </div>
              <div className="mt-3 flex items-end justify-between border-t border-line pt-3">
                <span className="text-xs font-semibold text-ink">Total bayar</span>
                <span className="font-display text-2xl font-bold text-forest">{formatIDR(order.total)}</span>
              </div>
              <div className="mt-4 flex items-start gap-2 rounded-xl bg-sage-pale/50 p-3">
                <QrCode className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />
                <p className="text-[10px] leading-relaxed text-forest/75">
                  Pembayaran diverifikasi admin, bukan otomatis. Jangan mengirim bukti ke pihak lain.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
