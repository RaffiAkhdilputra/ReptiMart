import { useId, useRef, useState } from 'react'
import { ImagePlus, Loader2, Trash2, RefreshCw } from 'lucide-react'
import { compressImage } from '../../lib/image'
import { cn } from '../../lib/format'

interface ImageUploadProps {
  value?: string
  onChange: (value: string) => void
  label?: string
  hint?: string
  aspect?: 'square' | 'wide' | 'portrait'
  required?: boolean
  className?: string
}

const aspects = {
  square: 'aspect-square',
  wide: 'aspect-[16/9]',
  portrait: 'aspect-[4/5]',
}

export function ImageUpload({
  value,
  onChange,
  label = 'Foto',
  hint = 'JPG, PNG, atau WebP. Maksimal 5 MB.',
  aspect = 'wide',
  required = false,
  className,
}: ImageUploadProps) {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)

  async function handleFile(file?: File) {
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const compressed = await compressImage(file)
      onChange(compressed)
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Gagal mengunggah gambar.')
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    if (busy) return
    const file = event.dataTransfer.files?.[0]
    void handleFile(file)
  }

  return (
    <div className={className}>
      {label && (
        <span className="label">
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </span>
      )}
      <div
        className={cn(
          'relative overflow-hidden rounded-xl border border-dashed border-sage/70 bg-sage-pale/25 transition',
          aspects[aspect],
          !value && 'hover:border-forest hover:bg-sage-pale/50',
          dragging && 'border-forest bg-sage-pale/70 ring-4 ring-sage/15',
        )}
        onDragOver={(event) => {
          event.preventDefault()
          if (!busy) setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        {value ? (
          <>
            <img src={value} alt="Pratinjau gambar" className="h-full w-full object-cover" />
            <div className="absolute inset-0 flex items-end justify-end gap-2 bg-gradient-to-t from-forest-deep/55 via-transparent to-transparent p-2.5">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-forest transition hover:bg-white"
                disabled={busy}
              >
                <RefreshCw className="h-3 w-3" /> Ganti
              </button>
              <button
                type="button"
                onClick={() => onChange('')}
                className="inline-flex items-center gap-1 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-red-600 transition hover:bg-white"
                disabled={busy}
              >
                <Trash2 className="h-3 w-3" /> Hapus
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center"
          >
            {busy ? (
              <Loader2 className="h-6 w-6 animate-spin text-forest" />
            ) : (
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-forest shadow-sm">
                <ImagePlus className="h-5 w-5" />
              </span>
            )}
            <span className="text-xs font-semibold text-forest">
              {busy ? 'Memproses gambar...' : 'Pilih gambar'}
            </span>
            <span className="text-[11px] text-muted">atau seret file ke sini</span>
          </button>
        )}
        {busy && value && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/60">
            <Loader2 className="h-6 w-6 animate-spin text-forest" />
          </div>
        )}
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          onChange={(event) => void handleFile(event.target.files?.[0])}
        />
      </div>
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>
      )}
    </div>
  )
}
