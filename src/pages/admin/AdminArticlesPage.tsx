import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Eye, EyeOff, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { PageHeader } from '../../components/dashboard/PageHeader'
import { StatCard } from '../../components/dashboard/StatCard'
import { DataTable } from '../../components/dashboard/DataTable'
import type { Column } from '../../components/dashboard/DataTable'
import { EmptyState } from '../../components/common/EmptyState'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { SafeImage } from '../../components/common/SafeImage'
import type { Article, ArticleCategory } from '../../types'
import { articleCategoryLabels } from '../../lib/constants'
import { formatDate } from '../../lib/format'

export function AdminArticlesPage() {
  const articles = useAppStore((state) => state.articles)
  const toggleArticlePublished = useAppStore((state) => state.toggleArticlePublished)
  const deleteArticle = useAppStore((state) => state.deleteArticle)
  const pushToast = useAppStore((state) => state.pushToast)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'all' | ArticleCategory>('all')
  const [deleteTarget, setDeleteTarget] = useState<Article | null>(null)

  const filtered = articles
    .filter((article) => {
      const matchesCategory = category === 'all' || article.category === category
      const haystack = `${article.title} ${article.author} ${article.excerpt}`.toLowerCase()
      return matchesCategory && (!query.trim() || haystack.includes(query.toLowerCase()))
    })
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))

  const published = articles.filter((article) => article.published).length
  const drafts = articles.length - published

  function handleToggle(article: Article) {
    const result = toggleArticlePublished(article.id)
    if (!result.ok) {
      pushToast('error', 'Gagal mengubah publikasi', result.error)
      return
    }
    pushToast(
      'success',
      article.published ? 'Artikel dijadikan draf' : 'Artikel dipublikasikan',
      article.published ? 'Artikel tidak tampil di halaman panduan publik.' : article.title,
    )
  }

  function confirmDelete() {
    if (!deleteTarget) return
    const result = deleteArticle(deleteTarget.id)
    if (!result.ok) {
      pushToast('error', 'Gagal menghapus artikel', result.error)
      setDeleteTarget(null)
      return
    }
    pushToast('success', 'Artikel dihapus', deleteTarget.title)
    setDeleteTarget(null)
  }

  const columns: Column<Article>[] = [
    {
      key: 'article',
      header: 'Artikel',
      render: (article) => (
        <div className="flex min-w-[280px] items-center gap-3">
          <SafeImage src={article.image} alt={article.title} className="h-11 w-16 shrink-0 rounded-lg" />
          <div className="min-w-0">
            <p className="line-clamp-2 text-[11.5px] font-semibold leading-snug text-ink">{article.title}</p>
            <p className="mt-0.5 text-[9.5px] text-muted">{article.author}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Kategori',
      render: (article) => (
        <span className="rounded-full bg-sage-pale px-2 py-0.5 text-[9.5px] font-semibold text-forest">
          {articleCategoryLabels[article.category]}
        </span>
      ),
    },
    {
      key: 'date',
      header: 'Tanggal',
      render: (article) => <span className="text-[10px] text-muted">{formatDate(article.publishedAt)}</span>,
    },
    {
      key: 'read',
      header: 'Baca',
      render: (article) => <span className="text-[10px] text-muted">{article.readMinutes} menit</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (article) => (
        <span
          className={
            article.published
              ? 'inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[9.5px] font-semibold text-emerald-700'
              : 'inline-flex rounded-full border border-stone-200 bg-stone-100 px-2 py-0.5 text-[9.5px] font-semibold text-stone-600'
          }
        >
          {article.published ? 'Publik' : 'Draf'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      render: (article) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => handleToggle(article)}
            className="rounded-lg p-2 text-muted transition hover:bg-sage-pale hover:text-forest"
            title={article.published ? 'Jadikan draf' : 'Publikasikan'}
            aria-label={article.published ? 'Jadikan draf' : 'Publikasikan'}
          >
            {article.published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          </button>
          <Link
            to={`/admin/articles/${article.id}/edit`}
            className="rounded-lg p-2 text-muted transition hover:bg-sage-pale hover:text-forest"
            aria-label="Ubah artikel"
            title="Ubah artikel"
          >
            <Pencil className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => setDeleteTarget(article)}
            className="rounded-lg p-2 text-muted transition hover:bg-red-50 hover:text-red-600"
            aria-label="Hapus artikel"
            title="Hapus artikel"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Artikel edukasi"
        description="Kelola panduan perawatan untuk Feeding, Habitat, Health, dan Handling."
        action={
          <Link to="/admin/articles/new" className="btn-primary btn-sm">
            <Plus className="h-3.5 w-3.5" /> Tulis artikel
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total artikel" value={articles.length} icon={BookOpen} hint="Semua kategori" />
        <StatCard label="Publik" value={published} icon={Eye} accent="sage" hint="Tampil di /care" />
        <StatCard label="Draf" value={drafts} icon={EyeOff} accent="sand" hint="Belum tampil" />
        <StatCard
          label="Kategori terpakai"
          value={new Set(articles.map((article) => article.category)).size}
          icon={BookOpen}
          hint="Dari 4 kategori"
        />
      </div>

      <div className="mt-5 flex flex-col gap-3 rounded-[18px] border border-line bg-white p-3.5 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-[300px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari judul atau penulis"
            className="input h-9 rounded-full pl-9 text-xs"
            aria-label="Cari artikel"
          />
        </div>
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value as 'all' | ArticleCategory)}
          className="input h-9 w-[180px] rounded-full py-0 text-xs"
          aria-label="Filter kategori artikel"
        >
          <option value="all">Semua kategori</option>
          {(Object.keys(articleCategoryLabels) as ArticleCategory[]).map((key) => (
            <option key={key} value={key}>
              {articleCategoryLabels[key]}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={<BookOpen className="h-6 w-6" />}
            title={articles.length === 0 ? 'Belum ada artikel' : 'Artikel tidak ditemukan'}
            message={
              articles.length === 0
                ? 'Tulis panduan pertama untuk membantu keeper baru merawat reptilnya.'
                : 'Ubah kata kunci atau pilih kategori lain untuk melihat artikel.'
            }
            action={
              articles.length === 0 ? (
                <Link to="/admin/articles/new" className="btn-primary">
                  <Plus className="h-4 w-4" /> Tulis artikel
                </Link>
              ) : undefined
            }
          />
        </div>
      ) : (
        <>
          <div className="mt-4 hidden rounded-[18px] border border-line bg-white shadow-soft lg:block">
            <DataTable columns={columns} rows={filtered} />
          </div>

          <div className="mt-4 space-y-3 lg:hidden">
            {filtered.map((article) => (
              <article key={article.id} className="rounded-2xl border border-line bg-white p-3.5 shadow-soft">
                <div className="flex gap-3">
                  <SafeImage src={article.image} alt={article.title} className="h-16 w-20 shrink-0 rounded-lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="line-clamp-2 text-[11.5px] font-semibold leading-snug text-ink">{article.title}</p>
                      <span
                        className={
                          article.published
                            ? 'shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-semibold text-emerald-700'
                            : 'shrink-0 rounded-full bg-stone-100 px-2 py-0.5 text-[9px] font-semibold text-stone-600'
                        }
                      >
                        {article.published ? 'Publik' : 'Draf'}
                      </span>
                    </div>
                    <p className="mt-1 text-[9.5px] text-muted">
                      {articleCategoryLabels[article.category]} · {formatDate(article.publishedAt)}
                    </p>
                    <p className="text-[9.5px] text-muted">{article.author} · {article.readMinutes} menit baca</p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5">
                  <button
                    type="button"
                    onClick={() => handleToggle(article)}
                    className="inline-flex items-center gap-1 text-[10px] font-semibold text-forest"
                  >
                    {article.published ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                    {article.published ? 'Jadikan draf' : 'Publikasikan'}
                  </button>
                  <div className="flex items-center gap-3">
                    <Link to={`/admin/articles/${article.id}/edit`} className="inline-flex items-center gap-1 text-[10px] font-semibold text-forest">
                      <Pencil className="h-3 w-3" /> Ubah
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(article)}
                      className="inline-flex items-center gap-1 text-[10px] font-semibold text-red-600"
                    >
                      <Trash2 className="h-3 w-3" /> Hapus
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Hapus artikel ini?"
        message={`“${deleteTarget?.title}” akan dihapus permanen dan tidak lagi tersedia di halaman panduan.`}
        confirmLabel="Hapus artikel"
        onConfirm={confirmDelete}
      />
    </div>
  )
}
