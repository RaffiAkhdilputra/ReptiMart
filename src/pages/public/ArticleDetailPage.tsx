import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BookOpen, Clock, CalendarDays, ShoppingBag } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { SafeImage } from '../../components/common/SafeImage'
import { Breadcrumbs } from '../../components/common/SectionHeading'
import { EmptyState } from '../../components/common/EmptyState'
import { articleCategoryLabels } from '../../lib/constants'
import { formatDate, initials } from '../../lib/format'

export function ArticleDetailPage() {
  const { slug } = useParams()
  const allArticles = useAppStore((state) => state.articles)
  const articles = useMemo(
    () =>
      [...allArticles]
        .filter((article) => article.published)
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [allArticles],
  )
  const article = articles.find((candidate) => candidate.slug === slug)

  if (!article) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={<BookOpen className="h-6 w-6" />}
          title="Artikel tidak ditemukan"
          message="Panduan ini mungkin sudah dipindahkan atau belum dipublikasikan. Lihat artikel perawatan lainnya."
          action={
            <Link to="/care" className="btn-primary">
              Kembali ke panduan
            </Link>
          }
        />
      </div>
    )
  }

  const related = [...articles]
    .filter((candidate) => candidate.id !== article.id)
    .sort((a, b) => {
      const aSame = a.category === article.category ? 1 : 0
      const bSame = b.category === article.category ? 1 : 0
      return bSame - aSame
    })
    .slice(0, 3)

  return (
    <div>
      <div className="container-page pb-4 pt-5 sm:pt-7">
        <Breadcrumbs
          items={[
            { label: 'Beranda', to: '/' },
            { label: 'Panduan perawatan', to: '/care' },
            { label: articleCategoryLabels[article.category], to: `/care?kategori=${article.category}` },
            { label: article.title },
          ]}
        />
      </div>

      <article className="container-page pb-12 sm:pb-16">
        <div className="mx-auto max-w-3xl text-center">
          <Link
            to={`/care?kategori=${article.category}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-sage-pale px-3 py-1.5 text-[11px] font-semibold text-forest"
          >
            {articleCategoryLabels[article.category]}
          </Link>
          <h1 className="mt-4 font-display text-[32px] font-semibold leading-[1.06] tracking-tight text-forest-deep sm:text-[46px]">
            {article.title}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-[14px] leading-relaxed text-muted">{article.excerpt}</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] text-muted">
            <span className="inline-flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-forest text-[9px] font-bold text-cream">
                {initials(article.author)}
              </span>
              <span className="font-semibold text-ink">{article.author}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5" /> {formatDate(article.publishedAt)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" /> {article.readMinutes} menit baca
            </span>
          </div>
        </div>

        <div className="mx-auto mt-8 max-w-5xl overflow-hidden rounded-[26px] border border-line bg-white shadow-soft">
          <SafeImage
            src={article.image}
            alt={article.title}
            className="aspect-[16/9] w-full"
            loading="eager"
          />
        </div>

        <div className="mx-auto mt-10 grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,1fr)_290px]">
          <div>
            <div className="article-body mx-auto max-w-[700px]">
              {article.content.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <div className="mx-auto mt-8 flex max-w-[700px] flex-col gap-4 rounded-[22px] bg-forest p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[11px] font-medium text-sage">Siapkan kebutuhan reptilmu</p>
                <p className="mt-1 font-display text-lg font-semibold text-cream">
                  Belanja dari seller terverifikasi
                </p>
              </div>
              <Link to="/shop" className="btn-sand btn-sm shrink-0">
                <ShoppingBag className="h-3.5 w-3.5" /> Buka katalog
              </Link>
            </div>

            <div className="mx-auto mt-8 flex max-w-[700px] items-center justify-between border-t border-line pt-6">
              <Link to="/care" className="inline-flex items-center gap-2 text-xs font-semibold text-forest">
                <ArrowLeft className="h-3.5 w-3.5" /> Semua panduan
              </Link>
              <p className="text-[10.5px] text-muted">Ditinjau oleh tim ReptiMart</p>
            </div>
          </div>

          <aside className="lg:sticky lg:top-[88px] lg:self-start">
            <h2 className="font-display text-lg font-semibold text-ink">Artikel terkait</h2>
            <div className="mt-4 space-y-3">
              {related.map((item) => (
                <Link
                  key={item.id}
                  to={`/care/${item.slug}`}
                  className="group flex gap-3 rounded-2xl border border-line bg-white p-2.5 shadow-soft transition hover:border-sage"
                >
                  <SafeImage
                    src={item.image}
                    alt={item.title}
                    className="h-[70px] w-[70px] shrink-0 rounded-xl"
                  />
                  <div className="min-w-0 py-0.5">
                    <p className="text-[9.5px] font-semibold text-moss">{articleCategoryLabels[item.category]}</p>
                    <h3 className="mt-1 line-clamp-2 text-[12px] font-semibold leading-snug text-ink transition group-hover:text-forest">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-[10px] text-muted">{item.readMinutes} menit baca</p>
                  </div>
                </Link>
              ))}
            </div>
            <div className="mt-5 rounded-2xl border border-line bg-sand-light/60 p-4">
              <p className="text-[11px] font-semibold text-forest">Butuh saran personal?</p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">
                Tanyakan kebutuhan kandang atau pakanmu langsung ke seller terverifikasi.
              </p>
              <Link
                to="/shop"
                className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-forest"
              >
                Jelajahi produk <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </aside>
        </div>
      </article>
    </div>
  )
}
