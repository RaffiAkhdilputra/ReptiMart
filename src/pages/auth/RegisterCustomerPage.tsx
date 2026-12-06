import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { Field, Input } from '../../components/forms/Field'
import { PasswordInput } from '../../components/forms/PasswordInput'

export function RegisterCustomerPage() {
  const navigate = useNavigate()
  const registerCustomer = useAppStore((state) => state.registerCustomer)
  const pushToast = useAppStore((state) => state.pushToast)
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirm: '',
    agree: false,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  function update(key: keyof typeof form, value: string | boolean) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (!form.name.trim()) nextErrors.name = 'Nama lengkap wajib diisi.'
    if (!form.email.trim()) nextErrors.email = 'Email wajib diisi.'
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = 'Format email belum benar.'
    if (!form.phone.trim()) nextErrors.phone = 'Nomor WhatsApp wajib diisi.'
    else if (form.phone.replace(/\D/g, '').length < 9) nextErrors.phone = 'Nomor telepon terlalu pendek.'
    if (!form.password) nextErrors.password = 'Kata sandi wajib diisi.'
    else if (form.password.length < 6) nextErrors.password = 'Gunakan minimal 6 karakter.'
    if (form.confirm !== form.password) nextErrors.confirm = 'Konfirmasi kata sandi tidak cocok.'
    if (!form.agree) nextErrors.agree = 'Setujui ketentuan layanan untuk melanjutkan.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const result = registerCustomer({
      name: form.name,
      email: form.email,
      phone: form.phone,
      password: form.password,
    })
    if (!result.ok) {
      setErrors({ form: result.error ?? 'Registrasi gagal. Coba lagi.' })
      return
    }
    pushToast('success', 'Akun berhasil dibuat', 'Selamat bergabung di ReptiMart. Mulai jelajahi katalog.')
    navigate('/orders', { replace: true })
  }

  return (
    <div>
      <div className="mb-7">
        <p className="text-[11.5px] font-semibold text-moss">Daftar sebagai pembeli</p>
        <h1 className="mt-1.5 font-display text-[30px] font-semibold leading-tight tracking-tight text-forest-deep sm:text-[34px]">
          Mulai rawat reptil dengan lebih tenang.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Simpan pesanan, unggah bukti pembayaran, dan ikuti status pengiriman dari satu akun.
        </p>
      </div>

      {errors.form && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <p className="text-xs leading-relaxed text-red-700">{errors.form}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Field label="Nama lengkap" htmlFor="name" error={errors.name} required>
          <Input
            id="name"
            value={form.name}
            onChange={(event) => update('name', event.target.value)}
            placeholder="Nama sesuai identitas"
            autoComplete="name"
            invalid={Boolean(errors.name)}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email" htmlFor="email" error={errors.email} required>
            <Input
              id="email"
              type="email"
              value={form.email}
              onChange={(event) => update('email', event.target.value)}
              placeholder="nama@email.com"
              autoComplete="email"
              invalid={Boolean(errors.email)}
            />
          </Field>
          <Field label="Nomor WhatsApp" htmlFor="phone" error={errors.phone} required>
            <Input
              id="phone"
              value={form.phone}
              onChange={(event) => update('phone', event.target.value)}
              placeholder="08xx-xxxx-xxxx"
              autoComplete="tel"
              invalid={Boolean(errors.phone)}
            />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Kata sandi" htmlFor="password" error={errors.password} hint="Minimal 6 karakter." required>
            <PasswordInput
              id="password"
              value={form.password}
              onChange={(value) => update('password', value)}
              autoComplete="new-password"
              invalid={Boolean(errors.password)}
            />
          </Field>
          <Field label="Ulangi kata sandi" htmlFor="confirm" error={errors.confirm} required>
            <PasswordInput
              id="confirm"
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
            Saya setuju dengan ketentuan layanan dan memahami bahwa ini adalah aplikasi demo tanpa transaksi
            pembayaran nyata.
          </span>
        </label>
        {errors.agree && <p className="-mt-2 text-xs font-medium text-red-600">{errors.agree}</p>}

        <button type="submit" className="btn-primary btn-lg w-full">
          Buat akun <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-muted">
        Sudah punya akun?{' '}
        <Link to="/login" className="font-semibold text-forest underline decoration-sage underline-offset-2">
          Masuk di sini
        </Link>
      </p>

      <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-sage-pale/50 p-3.5">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
        <p className="text-[11px] leading-relaxed text-forest/75">
          Data demo disimpan di browser kamu. Tidak ada data yang dikirim ke server eksternal.
        </p>
      </div>

      <div className="mt-5 border-t border-line pt-4 text-center text-[11px] text-muted">
        Ingin berjualan di ReptiMart?{' '}
        <Link to="/register/seller" className="font-semibold text-forest">
          Daftar akun penjual
        </Link>
      </div>
    </div>
  )
}
