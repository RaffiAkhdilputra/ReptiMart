import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Package, UserRound } from 'lucide-react'
import { useCurrentUser } from '../../store/selectors'
import { useAppStore } from '../../store/useAppStore'
import { Breadcrumbs } from '../../components/common/SectionHeading'
import { Field, Input, Textarea } from '../../components/forms/Field'
import { formatDate, initials } from '../../lib/format'

export function ProfilePage() {
  const user = useCurrentUser()
  const updateProfile = useAppStore((state) => state.updateProfile)
  const pushToast = useAppStore((state) => state.pushToast)
  const orders = useAppStore((state) => state.orders)
  const [saved, setSaved] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [form, setForm] = useState({
    name: user?.name ?? '',
    phone: user?.phone ?? '',
    city: user?.city ?? '',
    address: user?.address ?? '',
  })

  if (!user) return null

  const myOrders = orders.filter((order) => order.customerId === user.id)

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (!form.name.trim()) nextErrors.name = 'Nama wajib diisi.'
    if (!form.phone.trim()) nextErrors.phone = 'Nomor telepon wajib diisi.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    const result = updateProfile(form)
    if (!result.ok) {
      pushToast('error', 'Gagal menyimpan profil', result.error)
      return
    }
    setSaved(true)
    pushToast('success', 'Profil diperbarui', 'Perubahan data profil berhasil disimpan.')
    window.setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div>
      <div className="border-b border-line/70 bg-white/40">
        <div className="container-page py-7 sm:py-9">
          <Breadcrumbs items={[{ label: 'Beranda', to: '/' }, { label: 'Profil saya' }]} />
          <h1 className="mt-3 font-display text-[30px] font-semibold tracking-tight text-forest-deep sm:text-[38px]">
            Profil saya
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Kelola data kontak dan alamat agar pengiriman reptilmu berjalan lancar.
          </p>
        </div>
      </div>

      <div className="container-page py-8 sm:py-10">
        <div className="grid gap-5 lg:grid-cols-[300px_1fr] lg:items-start">
          <aside className="space-y-4">
            <div className="rounded-[22px] border border-line bg-white p-5 shadow-soft">
              <div className="flex items-center gap-3">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-forest text-lg font-bold text-cream">
                  {initials(user.name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-display text-lg font-semibold text-ink">{user.name}</p>
                  <p className="truncate text-[11px] text-muted">{user.email}</p>
                  <span className="mt-1 inline-flex rounded-full bg-sage-pale px-2 py-0.5 text-[9.5px] font-semibold text-forest">
                    Pembeli
                  </span>
                </div>
              </div>
              <div className="mt-5 space-y-2 border-t border-line pt-4 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-muted">Bergabung</span>
                  <span className="font-medium text-ink">{formatDate(user.createdAt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Total pesanan</span>
                  <span className="font-medium text-ink">{myOrders.length}</span>
                </div>
              </div>
              <Link to="/orders" className="btn-secondary btn-sm mt-4 w-full">
                <Package className="h-3.5 w-3.5" /> Lihat pesanan
              </Link>
            </div>

            <div className="rounded-[22px] border border-line bg-sand-light/60 p-4">
              <div className="flex items-center gap-2">
                <UserRound className="h-4 w-4 text-forest" />
                <p className="text-[11.5px] font-semibold text-ink">Kenapa data ini penting?</p>
              </div>
              <p className="mt-1.5 text-[10.5px] leading-relaxed text-muted">
                Admin dan seller menggunakan nomor serta alamat ini untuk mengoordinasikan pengiriman,
                terutama untuk reptil hidup. Pastikan aktif dan mudah dihubungi.
              </p>
            </div>
          </aside>

          <div className="rounded-[22px] border border-line bg-white p-5 shadow-soft sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">Data profil</h2>
                <p className="mt-1 text-xs text-muted">Perbarui nama, nomor WhatsApp, dan alamat utama.</p>
              </div>
              {saved && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10.5px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Tersimpan
                </span>
              )}
            </div>

            <form onSubmit={handleSubmit} className="mt-6" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Nama lengkap" htmlFor="profile-name" error={errors.name} required>
                  <Input
                    id="profile-name"
                    value={form.name}
                    onChange={(event) => setForm({ ...form, name: event.target.value })}
                    invalid={Boolean(errors.name)}
                  />
                </Field>
                <Field label="Email" htmlFor="profile-email" hint="Email tidak dapat diubah pada demo.">
                  <Input id="profile-email" value={user.email} disabled />
                </Field>
                <Field label="Nomor WhatsApp" htmlFor="profile-phone" error={errors.phone} required>
                  <Input
                    id="profile-phone"
                    value={form.phone}
                    onChange={(event) => setForm({ ...form, phone: event.target.value })}
                    invalid={Boolean(errors.phone)}
                  />
                </Field>
                <Field label="Kota" htmlFor="profile-city">
                  <Input
                    id="profile-city"
                    value={form.city}
                    onChange={(event) => setForm({ ...form, city: event.target.value })}
                    placeholder="Contoh: Bandung"
                  />
                </Field>
              </div>
              <Field
                label="Alamat lengkap"
                htmlFor="profile-address"
                className="mt-4"
                hint="Alamat ini akan menjadi prefill saat checkout."
              >
                <Textarea
                  id="profile-address"
                  value={form.address}
                  onChange={(event) => setForm({ ...form, address: event.target.value })}
                  placeholder="Jalan, nomor rumah, RT/RW, kelurahan, kecamatan"
                  rows={3}
                />
              </Field>
              <div className="mt-5 flex flex-col-reverse gap-2 border-t border-line pt-5 sm:flex-row sm:justify-end">
                <Link to="/" className="btn-secondary">
                  Batal
                </Link>
                <button type="submit" className="btn-primary">
                  Simpan perubahan <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
