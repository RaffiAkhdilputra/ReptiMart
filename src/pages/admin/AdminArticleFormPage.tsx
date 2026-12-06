import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, BookOpen, Eye, ImageIcon, Plus, Save, Trash2 } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { PageHeader } from '../../components/dashboard/PageHeader'
import { EmptyState } from '../../components/common/EmptyState'
import { SafeImage } from '../../components/common/SafeImage'
import { Field, Input, Select, Textarea } from '../../components/forms/Field'
import { ImageUpload } from '../../components/forms/ImageUpload'
import type { ArticleCategory } from '../../types'
import { articleCategoryLabels } from '../../lib/constants'
import { formatDate } from '../../lib/format'

export function AdminArticleFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const articles = useAppStore((state) => state.articles)
  const saveArticle = useAppStore((state) => state.saveArticle)
  const pushToast = useAppStore((state) => state.pushToast)

  const article = id ? articles.find((candidate) => candidate.id === id) : undefined
  const isEdit = Boolean(id)

  const [form, setForm] = useState(() => ({
    title: article?.title ?? '',
    category: (article?.category ?? 'Feeding') as ArticleCategory,
    excerpt: article?.excerpt ?? '',
    image: article?.image ?? '',
    author: article?.author ?? 'Tim ReptiMart',
    readMinutes: String(article?.readMinutes ?? 4),
    published: article?.published ?? true,
    content: article?.content.length ? [...article.content] : ['', '', ''],
  }))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  if (isEdit && !article) {
    return (
      <div>
        <PageHeader title="Artikel tidak ditemukan" />
        <EmptyState
          icon={<BookOpen className="h-6 w-6" />}
          title="Artikel tidak dapat diubah"
          message="Artikel ini mungkin sudah dihapus. Kembali ke daftar artikel untuk menulis atau mengubah artikel lain."
          action={
            <Link to="/admin/articles" className="btn-primary">
              Kembali ke artikel
            </Link>
          }
        />
      </div>
    )
  }

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function updateParagraph(index: number, value: string) {
    setForm((current) => ({
      ...current,
      content: current.content.map((paragraph, paragraphIndex) => (paragraphIndex === index ? value : paragraph)),
    }))
  }

  function addParagraph() {
    setForm((current) => ({ ...current, content: [...current.content, ''] }))
  }

  function removeParagraph(index: number) {
    setForm((current) => ({
      ...current,
      content: current.content.length === 1 ? [''] : current.content.filter((_, i) => i !== index),
    }))
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (!form.title.trim()) nextErrors.title = 'Judul artikel wajib diisi.'
    else if (form.title.trim().length < 10) nextErrors.title = 'Judul minimal 10 karakter.'
    if (!form.excerpt.trim()) nextErrors.excerpt = 'Ringkasan wajib diisi.'
    else if (form.excerpt.trim().length < 20) nextErrors.excerpt = 'Ringkasan minimal 20 karakter.'
    if (!form.image) nextErrors.image = 'Tambahkan gambar sampul artikel.'
    if (!form.author.trim()) nextErrors.author = 'Nama penulis wajib diisi.'
    const minutes = Number(form.readMinutes)
    if (!form.readMinutes.trim() || !Number.isInteger(minutes) || minutes < 1 || minutes > 30) {
      nextErrors.readMinutes = 'Estimasi baca harus 1–30 menit.'
    }
    const paragraphs = form.content.map((paragraph) => paragraph.trim()).filter(Boolean)
    if (paragraphs.length === 0) nextErrors.content = 'Tulis minimal satu paragraf isi artikel.'
    else if (paragraphs[0].length < 40) nextErrors.content = 'Paragraf pertama minimal 40 karakter.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      document.querySelector<HTMLElement>('.input-error')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }

    setSaving(true)
    const result = saveArticle({
      id: article?.id,
      title: form.title.trim(),
      category: form.category,
      excerpt: form.excerpt.trim(),
      image: form.image,
      author: form.author.trim(),
      readMinutes: minutes,
      published: form.published,
      content: paragraphs,
    })
    setSaving(false)
    if (!result.ok) {
      pushToast('error', 'Gagal menyimpan artikel', result.error)
      return
    }
    pushToast(
      'success',
      isEdit ? 'Artikel diperbarui' : 'Artikel dibuat',
      form.published ? 'Artikel sudah tampil di halaman panduan.' : 'Artikel tersimpan sebagai draf.',
    )
    navigate('/admin/articles')
  }

  return (
    <div>
      <PageHeader
        title={isEdit ? 'Ubah artikel' : 'Tulis artikel'}
        description="Tulis panduan yang jelas dan praktis. Artikel publik tampil di halaman Panduan Perawatan."
        action={
          <Link to="/admin/articles" className="btn-secondary btn-sm">
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali
          </Link>
        }
      />

      <form onSubmit={handleSubmit} noValidate>
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_330px] xl:items-start">
          <div className="space-y-5">
            <section className="rounded-[22px] border border-line bg-white p-5 shadow-soft sm:p-6">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-moss" />
                <h2 className="font-display text-lg font-semibold text-ink">Informasi artikel</h2>
              </div>
              <div className="mt-4 space-y-4">
                <Field label="Judul" htmlFor="article-title" error={errors.title} required>
                  <Input
                    id="article-title"
                    value={form.title}
                    onChange={(event) => update('title', event.target.value)}
                    placeholder="Contoh: Menyusun terrarium leopard gecko yang nyaman"
                    invalid={Boolean(errors.title)}
                  />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Kategori" htmlFor="article-category" required>
                    <Select
                      id="article-category"
                      value={form.category}
                      onChange={(event) => update('category', event.target.value as ArticleCategory)}
                    >
                      {(Object.keys(articleCategoryLabels) as ArticleCategory[]).map((key) => (
                        <option key={key} value={key}>
                          {articleCategoryLabels[key]}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Penulis" htmlFor="article-author" error={errors.author} required>
                    <Input
                      id="article-author"
                      value={form.author}
                      onChange={(event) => update('author', event.target.value)}
                      invalid={Boolean(errors.author)}
                    />
                  </Field>
                  <Field
                    label="Estimasi waktu baca (menit)"
                    htmlFor="article-minutes"
                    error={errors.readMinutes}
                    hint="Gunakan angka 1–30."
                    required
                  >
                    <Input
                      id="article-minutes"
                      value={form.readMinutes}
                      onChange={(event) => update('readMinutes', event.target.value.replace(/[^\d]/g, ''))}
                      inputMode="numeric"
                      invalid={Boolean(errors.readMinutes)}
                    />
                  </Field>
                  <Field label="Status" htmlFor="article-status">
                    <div className="grid grid-cols-2 gap-2" id="article-status">
                      {[
                        { value: true, label: 'Publik' },
                        { value: false, label: 'Draf' },
                      ].map((option) => (
                        <button
                          key={String(option.value)}
                          type="button"
                          onClick={() => update('published', option.value)}
                          className={
                            form.published === option.value
                              ? 'rounded-xl border-2 border-forest bg-sage-pale/50 px-3 py-2.5 text-xs font-semibold text-forest'
                              : 'rounded-xl border border-line bg-white px-3 py-2.5 text-xs font-medium text-muted transition hover:border-sage'
                          }
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </Field>
                </div>
                <Field
                  label="Ringkasan"
                  htmlFor="article-excerpt"
                  error={errors.excerpt}
                  hint="Tampil di kartu artikel dan hasil pencarian."
                  required
                >
                  <Textarea
                    id="article-excerpt"
                    value={form.excerpt}
                    onChange={(event) => update('excerpt', event.target.value)}
                    rows={3}
                    invalid={Boolean(errors.excerpt)}
                  />
                </Field>
                <div>
                  <ImageUpload
                    value={form.image}
                    onChange={(value) => update('image', value)}
                    label="Gambar sampul"
                    aspect="wide"
                    required
                    hint="Gunakan foto lanskap dengan subjek yang jelas."
                  />
                  {errors.image && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.image}</p>}
                </div>
              </div>
            </section>

            <section className="rounded-[22px] border border-line bg-white p-5 shadow-soft sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-ink">Isi artikel</h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    Tulis dalam paragraf pendek. Paragraf kosong akan diabaikan saat disimpan.
                  </p>
                </div>
                <span className="rounded-full bg-sage-pale px-2.5 py-1 text-[10px] font-semibold text-forest">
                  {form.content.filter((paragraph) => paragraph.trim()).length} paragraf
                </span>
              </div>
              <div className="mt-4 space-y-3">
                {form.content.map((paragraph, index) => (
                  <div key={index}>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label htmlFor={`article-paragraph-${index}`} className="text-[11px] font-semibold text-muted">
                        Paragraf {index + 1}
                      </label>
                      <button
                        type="button"
                        onClick={() => removeParagraph(index)}
                        className="inline-flex items-center gap-1 text-[10px] font-medium text-muted transition hover:text-red-600"
                      >
                        <Trash2 className="h-3 w-3" /> Hapus
                      </button>
                    </div>
                    <textarea
                      id={`article-paragraph-${index}`}
                      value={paragraph}
                      onChange={(event) => updateParagraph(index, event.target.value)}
                      rows={4}
                      placeholder="Tulis paragraf panduan di sini..."
                      className="input resize-y text-sm leading-relaxed"
                    />
                  </div>
                ))}
              </div>
              {errors.content && <p className="mt-2 text-xs font-medium text-red-600">{errors.content}</p>}
              <button type="button" onClick={addParagraph} className="btn-secondary btn-sm mt-3">
                <Plus className="h-3.5 w-3.5" /> Tambah paragraf
              </button>
            </section>
          </div>

          <aside className="space-y-4 xl:sticky xl:top-[88px]">
            <div className="rounded-[22px] border border-line bg-white p-4 shadow-soft">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-ink">Pratinjau</h2>
                <span
                  className={
                    form.published
                      ? 'rounded-full bg-emerald-50 px-2 py-0.5 text-[9.5px] font-semibold text-emerald-700'
                      : 'rounded-full bg-stone-100 px-2 py-0.5 text-[9.5px] font-semibold text-stone-600'
                  }
                >
                  {form.published ? 'Publik' : 'Draf'}
                </span>
              </div>
              <div className="mt-3">
                <SafeImage
                  src={form.image || undefined}
                  alt="Pratinjau sampul artikel"
                  className="aspect-[16/9] w-full rounded-xl"
                />
              </div>
              <p className="mt-3 text-[9.5px] font-semibold text-moss">{articleCategoryLabels[form.category]}</p>
              <h3 className="mt-1 line-clamp-3 font-display text-[15px] font-semibold leading-snug text-ink">
                {form.title.trim() || 'Judul artikel'}
              </h3>
              <p className="mt-1.5 line-clamp-3 text-[10px] leading-relaxed text-muted">
                {form.excerpt.trim() || 'Ringkasan artikel akan tampil di sini.'}
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5 text-[9.5px] text-muted">
                <span>{form.author || 'Penulis'}</span>
                <span>{form.readMinutes || '0'} menit baca</span>
              </div>
              {article && (
                <p className="mt-2 text-[9px] text-muted">Dibuat {formatDate(article.publishedAt)}</p>
              )}
            </div>

            <div className="rounded-[22px] border border-line bg-white p-4 shadow-soft">
              <button type="submit" disabled={saving} className="btn-primary w-full">
                <Save className="h-4 w-4" />
                {saving ? 'Menyimpan...' : isEdit ? 'Simpan perubahan' : 'Simpan artikel'}
              </button>
              <Link to="/admin/articles" className="btn-secondary mt-2 w-full">
                Batal
              </Link>
              <div className="mt-3 flex items-start gap-2 text-[10px] leading-relaxed text-muted">
                <Eye className="mt-0.5 h-3.5 w-3.5 shrink-0 text-moss" />
                Artikel publik langsung tampil di halaman panduan setelah disimpan.
              </div>
            </div>

            <div className="rounded-[22px] border border-line bg-sand-light/60 p-4 text-[10px] leading-relaxed text-muted">
              <div className="flex items-center gap-2 text-ink">
                <ImageIcon className="h-3.5 w-3.5 text-forest" />
                <span className="text-[11px] font-semibold">Tips konten</span>
              </div>
              <p className="mt-1.5">
                Gunakan bahasa sederhana, sebutkan angka konkret (suhu, ukuran, jadwal), dan hindari
                klaim medis tanpa sumber.
              </p>
            </div>
          </aside>
        </div>
      </form>
    </div>
  )
}
