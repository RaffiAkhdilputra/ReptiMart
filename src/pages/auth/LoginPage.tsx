import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight, Sparkles } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { demoAccounts, dashboardPath } from '../../lib/constants'
import { Field, Input } from '../../components/forms/Field'
import { PasswordInput } from '../../components/forms/PasswordInput'

interface LocationState {
  from?: string
}

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const login = useAppStore((state) => state.login)
  const pushToast = useAppStore((state) => state.pushToast)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({})
  const [demoLoading, setDemoLoading] = useState('')

  const state = location.state as LocationState | null
  const from = state?.from

  function finish(role: NonNullable<ReturnType<typeof login>['role']>, name: string) {
    pushToast('success', `Selamat datang, ${name.split(' ')[0]}!`, 'Kamu berhasil masuk ke ReptiMart.')
    navigate(from && from !== '/login' ? from : dashboardPath(role), { replace: true })
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const nextErrors: typeof errors = {}
    if (!email.trim()) nextErrors.email = 'Email wajib diisi.'
    if (!password) nextErrors.password = 'Kata sandi wajib diisi.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const result = login(email, password)
    if (!result.ok || !result.role) {
      setErrors({ form: result.error })
      return
    }
    const user = useAppStore.getState().users.find((candidate) => candidate.email === email.trim().toLowerCase())
    finish(result.role, user?.name ?? 'Kamu')
  }

  function handleDemo(emailAddress: string, passwordValue: string, label: string) {
    setDemoLoading(label)
    setErrors({})
    const result = login(emailAddress, passwordValue)
    if (!result.ok || !result.role) {
      setErrors({ form: result.error })
      setDemoLoading('')
      return
    }
    const user = useAppStore.getState().users.find((candidate) => candidate.email === emailAddress)
    finish(result.role, user?.name ?? 'Kamu')
  }

  return (
    <div>
      <div className="mb-7">
        <p className="text-[11.5px] font-semibold text-moss">Masuk ke akunmu</p>
        <h1 className="mt-1.5 font-display text-[30px] font-semibold leading-tight tracking-tight text-forest-deep sm:text-[34px]">
          Lanjutkan belanja dan rawat reptilmu.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Pembeli dan admin masuk lewat halaman yang sama. Kami arahkan ke dashboard sesuai peran.
        </p>
      </div>

      {errors.form && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <p className="text-xs leading-relaxed text-red-700">{errors.form}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Field label="Email" htmlFor="email" error={errors.email} required>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="nama@email.com"
            autoComplete="email"
            invalid={Boolean(errors.email)}
          />
        </Field>
        <Field label="Kata sandi" htmlFor="password" error={errors.password} required>
          <PasswordInput
            id="password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            invalid={Boolean(errors.password)}
          />
        </Field>
        <button type="submit" className="btn-primary btn-lg w-full">
          Masuk <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-muted">
        Belum punya akun?{' '}
        <Link to="/register" className="font-semibold text-forest underline decoration-sage underline-offset-2">
          Daftar sebagai pembeli
        </Link>
      </p>

      <div className="mt-7 rounded-2xl border border-line bg-white p-4 shadow-soft">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-moss" />
          <p className="text-[12px] font-semibold text-ink">Coba akun demo</p>
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-muted">
          Masuk langsung untuk mencoba alur pembeli dan admin.
        </p>
        <div className="mt-3 space-y-2">
          {demoAccounts.map((account) => (
            <div
              key={account.email}
              className="flex items-center justify-between gap-3 rounded-xl border border-line bg-cream/60 px-3 py-2"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-ink">{account.role}</p>
                <p className="truncate text-[10px] text-muted">{account.email}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDemo(account.email, account.password, account.role)}
                disabled={Boolean(demoLoading)}
                className="shrink-0 rounded-full border border-line bg-white px-3 py-1.5 text-[10.5px] font-semibold text-forest transition hover:border-sage hover:bg-sage-pale disabled:opacity-50"
              >
                {demoLoading === account.role ? 'Masuk...' : 'Gunakan'}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-col items-center gap-2 text-[11px] text-muted">
        <span>
          Marketplace reptil dengan verifikasi toko terkelola admin.{' '}
          <Link to="/register" className="font-semibold text-forest">
            Buat akun pembeli baru
          </Link>
        </span>
      </div>
    </div>
  )
}
