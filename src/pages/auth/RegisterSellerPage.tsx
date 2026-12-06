import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight, CheckCircle2, Clock3, ShieldCheck } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { Field, Input, Textarea } from '../../components/forms/Field'
import { PasswordInput } from '../../components/forms/PasswordInput'
import { ImageUpload } from '../../components/forms/ImageUpload'

export function RegisterSellerPage() {
  const navigate = useNavigate()
  const registerSeller = useAppStore((state) => state.registerSeller)
  const pushToast = useAppStore((state) => state.pushToast)
  const [form, setForm] = useState({
    ownerName: '',
    storeName: '',
    email: '',
    phone: '',
    city: '',
    description: '',
    password: '',
    confirm: '',
    logo: '',
    agree: false,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  function update(key: keyof typeof form, value: string | boolean) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (!form.ownerName.trim()) nextErrors.ownerName = 'Nama pemilik wajib diisi.'
    if (!form.storeName.trim()) nextErrors.storeName = 'Nama toko wajib diisi.'
    if (!form.email.trim()) nextErrors.email = 'Email wajib diisi.'
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = 'Format email belum benar.'
    if (!form.phone.trim()) nextErrors.phone = 'Nomor WhatsApp wajib diisi.'
    if (!form.city.trim()) nextErrors.city = 'Kota wajib diisi.'
    if (!form.description.trim()) nextErrors.description = 'Ceritakan singkat tentang tokomu.'
    else if (form.description.trim().length < 40) nextErrors.description = 'Tambahkan minimal 40 karakter agar admin dapat menilai tokomu.'
    if (!form.password) nextErrors.password = 'Kata sandi wajib diisi.'
    else if (form.password.length < 6) nextErrors.password = 'Gunakan minimal 6 karakter.'
    if (form.confirm !== form.password) nextErrors.confirm = 'Konfirmasi kata sandi tidak cocok.'
    if (!form.agree) nextErrors.agree = 'Setujui ketentuan penjual untuk melanjutkan.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const result = registerSeller({
      ownerName: form.ownerName,
      storeName: form.storeName,
      email: form.email,
      phone: form.phone,
      city: form.city,
      description: form.description,
      password: form.password,
      logo: form.logo || undefined,
    })
    if (!result.ok) {
      setErrors({ form: result.error ?? 'Registrasi gagal. Coba lagi.' })
      return
    }
    pushToast(
      'success',
      'Pengajuan toko terkirim',
      'Toko kamu menunggu verifikasi admin. Kamu tetap bisa melengkapi profil sambil menunggu.',
    )
    navigate('/seller', { replace: true })
  }

  return (
    <div>
      <div className="mb-6">
        <p className="text-[11.5px] font-semibold text-moss">Buka toko</p>
        <h1 className="mt-1.5 font-display text-[30px] font-semibold leading-tight tracking-tight text-forest-deep sm:text-[34px]">
          Jual reptil dan perlengkapannya di ReptiMart.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Isi data toko untuk pengajuan verifikasi. Produkmu akan tampil di katalog setelah disetujui admin.
        </p>
      </div>

      <div className="mb-5 grid gap-2 rounded-2xl border border-line bg-white p-3.5 text-[11px] sm:grid-cols-3">
        {[
          { icon: Clock3, title: 'Kirim pengajuan', text: 'Lengkapi profil toko' },
          { icon: ShieldCheck, title: 'Ditinjau admin', text: 'Verifikasi data toko' },
          { icon: CheckCircle2, title: 'Mulai berjualan', text: 'Produk tayang publik' },
        ].map((step) => (
          <div key={step.title} className="flex items-center gap-2.5 rounded-xl bg-cream/60 px-2.5 py-2">
            <step.icon className="h-4 w-4 shrink-0 text-moss" />
            <div>
              <p className="text-[10.5px] font-semibold text-ink">{step.title}</p>
              <p className="text-[9.5px] text-muted">{step.text}</p>
            </div>
          </div>
        ))}
      </div>

      {errors.form && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <p className="text-xs leading-relaxed text-red-700">{errors.form}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nama pemilik" htmlFor="ownerName" error={errors.ownerName} required>
            <Input
              id="ownerName"
              value={form.ownerName}
              onChange={(event) => update('ownerName', event.target.value)}
              placeholder="Nama lengkap"
              autoComplete="name"
              invalid={Boolean(errors.ownerName)}
            />
          </Field>
          <Field label="Nama toko" htmlFor="storeName" error={errors.storeName} required>
            <Input
              id="storeName"
              value={form.storeName}
              onChange={(event) => update('storeName', event.target.value)}
              placeholder="Contoh: Gecko Haven"
              invalid={Boolean(errors.storeName)}
            />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email toko" htmlFor="seller-email" error={errors.email} required>
            <Input
              id="seller-email"
              type="email"
              value={form.email}
              onChange={(event) => update('email', event.target.value)}
              placeholder="toko@email.com"
              autoComplete="email"
              invalid={Boolean(errors.email)}
            />
          </Field>
          <Field label="Nomor WhatsApp" htmlFor="seller-phone" error={errors.phone} required>
            <Input
              id="seller-phone"
              value={form.phone}
              onChange={(event) => update('phone', event.target.value)}
              placeholder="08xx-xxxx-xxxx"
              autoComplete="tel"
              invalid={Boolean(errors.phone)}
            />
          </Field>
        </div>
        <Field label="Kota operasional" htmlFor="seller-city" error={errors.city} required>
          <Input
            id="seller-city"
            value={form.city}
            onChange={(event) => update('city', event.target.value)}
            placeholder="Contoh: Yogyakarta"
            autoComplete="address-level2"
            invalid={Boolean(errors.city)}
          />
        </Field>
        <Field
          label="Tentang toko"
          htmlFor="seller-description"
          error={errors.description}
          hint="Ceritakan pengalaman, jenis reptil, dan komitmen perawatanmu."
          required
        >
          <Textarea
            id="seller-description"
            value={form.description}
            onChange={(event) => update('description', event.target.value)}
            placeholder="Kami adalah breeder leopard gecko sejak..."
            invalid={Boolean(errors.description)}
            rows={4}
          />
        </Field>
        <ImageUpload
          label="Logo toko (opsional)"
          value={form.logo}
          onChange={(value) => update('logo', value)}
          aspect="square"
          hint="Gunakan foto profil toko atau logo. Maksimal 5 MB."
          className="max-w-[150px]"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Kata sandi" htmlFor="seller-password" error={errors.password} required>
            <PasswordInput
              id="seller-password"
              value={form.password}
              onChange={(value) => update('password', value)}
              autoComplete="new-password"
              invalid={Boolean(errors.password)}
            />
          </Field>
          <Field label="Ulangi kata sandi" htmlFor="seller-confirm" error={errors.confirm} required>
            <PasswordInput
              id="seller-confirm"
              value={form.confirm}
              onChange={(value) => update('confirm', value)}
              autoComplete="new-password"
              invalid={Boolean(errors.confirm)}
            />
          </Field>
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-line bg-white p-3">
          <input
            type="checkbox"
            checked={form.agree}
            onChange={(event) => update('agree', event.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-line text-forest focus:ring-sage"
          />
          <span className="text-[11px] leading-relaxed text-muted">
            Saya menyatakan data yang diisi benar dan menyetujui ketentuan penjual. Saya memahami produk
            hanya dapat tayang setelah admin menyetujui pengajuan.
          </span>
        </label>
        {errors.agree && <p className="-mt-2 text-xs font-medium text-red-600">{errors.agree}</p>}

        <button type="submit" className="btn-primary btn-lg w-full">
          Kirim pengajuan toko <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-muted">
        Sudah punya toko?{' '}
        <Link to="/login" className="font-semibold text-forest underline decoration-sage underline-offset-2">
          Masuk ke dashboard penjual
        </Link>
      </p>
      <p className="mt-4 text-center text-[10.5px] leading-relaxed text-muted">
        Pengajuan akan berstatus <strong className="text-ink">Menunggu verifikasi</strong> sampai ditinjau admin.
      </p>
    </div>
  )
}
