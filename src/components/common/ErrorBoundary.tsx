import { Component, type ErrorInfo, type ReactNode } from 'react'
import { RotateCw, Home } from 'lucide-react'

interface Props {
  children: ReactNode
}

interface State {
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ReptiMart crashed:', error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children

    return (
      <div className="flex min-h-screen items-center justify-center bg-cream px-5 py-10">
        <div className="w-full max-w-md rounded-[22px] border border-line bg-white p-6 text-center shadow-soft sm:p-8">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">!</span>
          <h1 className="mt-4 font-display text-2xl font-semibold text-ink">Terjadi kesalahan</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Halaman tidak bisa ditampilkan. Data demo kamu tetap aman di browser — coba muat ulang
            halaman ini.
          </p>
          <p className="mt-3 rounded-lg bg-cream/80 px-3 py-2 text-left text-[11px] leading-relaxed text-muted">
            {this.state.error.message}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button type="button" className="btn-primary" onClick={() => window.location.reload()}>
              <RotateCw className="h-4 w-4" /> Muat ulang
            </button>
            <button type="button" className="btn-secondary" onClick={() => (window.location.href = '/')}>
              <Home className="h-4 w-4" /> Ke beranda
            </button>
          </div>
        </div>
      </div>
    )
  }
}