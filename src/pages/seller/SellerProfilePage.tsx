import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BadgeCheck,
  Banknote,
  CheckCircle2,
  Clock3,
  ExternalLink,
  RefreshCw,
  Save,
  ShieldAlert,
  Store,
  XCircle,
} from 'lucide-react'
import { useCurrentSeller, useCurrentUser } from '../../store/selectors'
import { useAppStore } from '../../store/useAppStore'
import { PageHeader } from '../../components/dashboard/PageHeader'
import { Field, Input, Textarea } from '../../components/forms/Field'
import { ImageUpload } from '../../components/forms/ImageUpload'
import { SellerStatusBadge } from '../../components/common/StatusBadge'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { formatDate, formatDateTime } from '../../lib/format'

export function SellerProfilePage() {
  const seller = useCurrentSeller()
  const user = useCurrentUser()
  const updateSellerProfile = useAppStore((state) => state.updateSellerProfile)
  const updateProfile = useAppStore((state) => state.updateProfile)
  const requestSellerReverification = useAppStore((state) => state.requestSellerReverification)
  const pushToast = useAppStore((state) => state.pushToast)

  const [form, setForm] = useState({
    storeName: seller?.storeName ?? '',
    ownerName: seller?.ownerName ?? '',
    phone: seller?.phone ?? '',
    city: seller?.city ?? '',
    description: seller?.description ?? '',
    bankName: seller?.bankName ?? '',
    bankAccount: seller?.bankAccount ?? '',
    logo: seller?.logo ?? '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saved, setSaved] = useState(false)
  const [resubmitOpen, setResubmitOpen] = useState(false)

  if (!seller || !user) return null

  function update(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!seller || !user) return
    const nextErrors: Record<string, string> = {}
    if (!form.storeName.trim()) nextErrors.storeName = 'Nama toko wajib diisi.'
    if (!form.ownerName.trim()) nextErrors.ownerName = 'Nama pemilik wajib diisi.'
    if (!form.phone.trim()) nextErrors.phone = 'Nomor WhatsApp wajib diisi.'
    if (!form.city.trim()) nextErrors.city = 'Kota wajib diisi.'
    if (!form.description.trim()) nextErrors.description = 'Deskripsi toko wajib diisi.'
    else if (form.description.trim().length < 40)
      nextErrors.description = 'Tambahkan minimal 40 karakter agar pembeli mengenal tokomu.'
    if (!form.bankName.trim()) nextErrors.bankName = 'Nama bank wajib diisi.'
    if (!form.bankAccount.trim()) nextErrors.bankAccount = 'Nomor rekening wajib diisi.'
    else if (form.bankAccount.replace(/\D/g, '').length < 6)
      nextErrors.bankAccount = 'Nomor rekening terlalu pendek.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const sellerResult = updateSellerProfile(seller.id, {
      storeName: form.storeName.trim(),
      ownerName: form.ownerName.trim(),
      phone: form.phone.trim(),
      city: form.city.trim(),
      description: form.description.trim(),
      bankName: form.bankName.trim(),
      bankAccount: form.bankAccount.trim(),
      logo: form.logo || undefined,
    })
    const profileResult = updateProfile({
      name: form.ownerName.trim(),
      phone: form.phone.trim(),
      city: form.city.trim(),
      address: user.address ?? '',
    })

    if (!sellerResult.ok || !profileResult.ok) {
      pushToast('error', 'Gagal menyimpan profil', sellerResult.error ?? profileResult.error)
      return
    }
    setSaved(true)
    pushToast('success', 'Profil toko diperbarui', 'Data toko dan kontak berhasil disimpan.')
    window.setTimeout(() => setSaved(false), 2500)
  }

  function handleResubmit() {
    const result = requestSellerReverification()
    setResubmitOpen(false)
    if (!result.ok) {
      pushToast('error', 'Gagal mengajukan ulang', result.error)
      return
    }
    pushToast(
      'success',
      'Pengajuan ulang terkirim',
      'Toko kamu kembali menunggu verifikasi admin. Produk baru aktif setelah disetujui.',
    )
  }

  return (
    <div>
      <PageHeader
        title="Profil toko"
        description="Kelola identitas toko, kontak, rekening pencairan, dan status verifikasi."
        action={
          <Link to="/shop" className="btn-secondary btn-sm">
            <ExternalLink className="h-3.5 w-3.5" /> Lihat katalog
          </Link>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[300px_1fr] lg:items-start">
        <aside className="space-y-4">
          <div className="rounded-[22px] border border-line bg-white p-5 shadow-soft">
            <div className="flex items-center gap-3">
              {form.logo ? (
                <img
                  src={form.logo}
                  alt={`Logo ${form.storeName || 'toko'}`}
                  className="h-16 w-16 shrink-0 rounded-2xl border border-line object-cover"
                />
              ) : (
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-forest text-cream">
                  <Store className="h-7 w-7" />
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate font-display text-lg font-semibold text-ink">
                  {form.storeName || 'Nama toko'}
                </p>
                <p className="truncate text-[11px] text-muted">{seller.email}</p>
                <div className="mt-1.5">
                  <SellerStatusBadge status={seller.status} />
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-2 border-t border-line pt-4 text-[11px]">
              <div className="flex justify-between gap-2">
                <span className="text-muted">Pemilik</span>
                <span className="text-right font-medium text-ink">{form.ownerName}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted">Kota</span>
                <span className="text-right font-medium text-ink">{form.city || '-'}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted">Diajukan</span>
                <span className="text-right text-ink">{formatDate(seller.appliedAt)}</span>
              </div>
              {seller.verifiedAt && (
                <div className="flex justify-between gap-2">
                  <span className="text-muted">Diverifikasi</span>
                  <span className="text-right text-ink">{formatDate(seller.verifiedAt)}</span>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-[22px] border border-line bg-white p-4 shadow-soft">
            <p className="text-[11.5px] font-semibold text-ink">Status toko</p>
            {seller.status === 'approved' && (
              <div className="mt-2 flex items-start gap-2 text-[10.5px] leading-relaxed text-emerald-800">
                <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                Toko terverifikasi. Produk aktif tampil di katalog publik.
              </div>
            )}
            {seller.status === 'pending' && (
              <div className="mt-2 flex items-start gap-2 text-[10.5px] leading-relaxed text-amber-800">
                <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                Menunggu peninjauan admin. Kamu tetap bisa melengkapi profil.
              </div>
            )}
            {seller.status === 'rejected' && (
              <div className="mt-2">
                <div className="flex items-start gap-2 text-[10.5px] leading-relaxed text-red-700">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                  <span>{seller.rejectionReason ?? 'Pengajuan toko ditolak admin.'}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setResubmitOpen(true)}
                  className="btn-primary btn-sm mt-3 w-full"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Ajukan ulang verifikasi
                </button>
              </div>
            )}
          </div>

          <div className="rounded-[22px] border border-line bg-sand-light/60 p-4">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-forest" />
              <p className="text-[11.5px] font-semibold text-ink">Tips lolos verifikasi</p>
            </div>
            <ul className="mt-2 space-y-1.5 text-[10.5px] leading-relaxed text-muted">
              <li>• Gunakan nama toko dan deskripsi yang jelas.</li>
              <li>• Sertakan nomor WhatsApp aktif.</li>
              <li>• Pastikan rekening atas nama pemilik toko.</li>
              <li>• Unggah logo atau foto toko yang asli.</li>
            </ul>
          </div>
        </aside>

        <div className="rounded-[22px] border border-line bg-white p-5 shadow-soft sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">Data toko</h2>
              <p className="mt-1 text-xs text-muted">
                Perubahan berlaku langsung di katalog dan digunakan admin untuk koordinasi.
              </p>
            </div>
            {saved && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10.5px] font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" /> Tersimpan
              </span>
            )}
          </div>

          {seller.status === 'rejected' && seller.rejectionReason && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5">
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <div>
                <p className="text-[11.5px] font-semibold text-red-800">Catatan admin</p>
                <p className="mt-0.5 text-[10.5px] leading-relaxed text-red-700/80">
                  {seller.rejectionReason} Perbarui data di bawah, lalu ajukan ulang verifikasi.
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nama toko" htmlFor="store-name" error={errors.storeName} required>
                <Input
                  id="store-name"
                  value={form.storeName}
                  onChange={(event) => update('storeName', event.target.value)}
                  invalid={Boolean(errors.storeName)}
                />
              </Field>
              <Field label="Nama pemilik" htmlFor="store-owner" error={errors.ownerName} required>
                <Input
                  id="store-owner"
                  value={form.ownerName}
                  onChange={(event) => update('ownerName', event.target.value)}
                  invalid={Boolean(errors.ownerName)}
                />
              </Field>
              <Field label="Email" htmlFor="store-email" hint="Email login tidak dapat diubah pada demo.">
                <Input id="store-email" value={seller.email} disabled />
              </Field>
              <Field label="Nomor WhatsApp" htmlFor="store-phone" error={errors.phone} required>
                <Input
                  id="store-phone"
                  value={form.phone}
                  onChange={(event) => update('phone', event.target.value)}
                  invalid={Boolean(errors.phone)}
                />
              </Field>
              <Field label="Kota" htmlFor="store-city" error={errors.city} required>
                <Input
                  id="store-city"
                  value={form.city}
                  onChange={(event) => update('city', event.target.value)}
                  invalid={Boolean(errors.city)}
                />
              </Field>
              <div className="sm:col-span-2">
                <ImageUpload
                  value={form.logo}
                  onChange={(value) => update('logo', value)}
                  label="Logo / foto toko"
                  aspect="square"
                  hint="Rasio persegi paling baik. Maksimal 5 MB."
                  className="max-w-[180px]"
                />
              </div>
            </div>

            <Field
              label="Deskripsi toko"
              htmlFor="store-description"
              error={errors.description}
              className="mt-4"
              hint="Ceritakan spesialisasi, pengalaman, dan komitmen perawatan."
              required
            >
              <Textarea
                id="store-description"
                value={form.description}
                onChange={(event) => update('description', event.target.value)}
                rows={4}
                invalid={Boolean(errors.description)}
              />
            </Field>

            <div className="mt-6 rounded-2xl border border-line bg-cream/50 p-4">
              <div className="flex items-center gap-2">
                <Banknote className="h-4 w-4 text-moss" />
                <h3 className="font-display text-base font-semibold text-ink">Rekening pencairan</h3>
              </div>
              <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
                Digunakan admin untuk mencairkan hasil penjualan setelah pesanan selesai.
              </p>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <Field label="Nama bank" htmlFor="store-bank" error={errors.bankName} required>
                  <Input
                    id="store-bank"
                    value={form.bankName}
                    onChange={(event) => update('bankName', event.target.value)}
                    placeholder="Contoh: BCA"
                    invalid={Boolean(errors.bankName)}
                  />
                </Field>
                <Field label="Nomor rekening" htmlFor="store-account" error={errors.bankAccount} required>
                  <Input
                    id="store-account"
                    value={form.bankAccount}
                    onChange={(event) => update('bankAccount', event.target.value)}
                    placeholder="1234567890"
                    inputMode="numeric"
                    invalid={Boolean(errors.bankAccount)}
                  />
                </Field>
              </div>
            </div>

            <div className="mt-5 flex flex-col-reverse gap-2 border-t border-line pt-5 sm:flex-row sm:justify-end">
              <Link to="/seller" className="btn-secondary">
                Batal
              </Link>
              <button type="submit" className="btn-primary">
                <Save className="h-4 w-4" /> Simpan profil
              </button>
            </div>
          </form>

          <p className="mt-4 text-[10px] leading-relaxed text-muted">
            Terakhir diperbarui {formatDateTime(seller.appliedAt)}. Data demo tersimpan di browser.
          </p>
        </div>
      </div>

      <ConfirmDialog
        open={resubmitOpen}
        onClose={() => setResubmitOpen(false)}
        title="Ajukan ulang verifikasi toko?"
        message="Pastikan data toko dan dokumen pendukung sudah diperbarui. Admin akan meninjau ulang pengajuanmu, dan produk baru aktif setelah disetujui."
        confirmLabel="Ajukan ulang"
        tone="primary"
        onConfirm={handleResubmit}
      />
    </div>
  )
}
