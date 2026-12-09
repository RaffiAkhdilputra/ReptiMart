import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, BookOpen, Clock, PenLine } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { SafeImage } from '../../components/common/SafeImage'
import { Breadcrumbs } from '../../components/common/SectionHeading'
import { EmptyState } from '../../components/common/EmptyState'
import { articleCategoryLabels } from '../../lib/constants'
import { formatDate } from '../../lib/format'
import { cn } from '../../lib/format'

const categories = ['Feeding', 'Habitat', 'Health', 'Handling'] as const

export function ArticlesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const allArticles = useAppStore((state) => state.articles)
  const articles = useMemo(
    () =>
      [...allArticles]
        .filter((article) => article.published)
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [allArticles],
  )
  const activeCategory = searchParams.get('kategori') ?? 'all'

  const filtered =
    activeCategory === 'all'
      ? articles
      : articles.filter((article) => article.category === activeCategory)
  const featured = filtered[0]
  const rest = filtered.slice(1)

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line bg-sand-light/50">
        <div className="pointer-events-none absolute inset-0 scale-pattern opacity-60" aria-hidden="true" />
        <div className="container-page relative py-8 sm:py-12">
          <Breadcrumbs items={[{ label: 'Beranda', to: '/' }, { label: 'Panduan perawatan' }]} />
          <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-moss">
                <BookOpen className="h-3.5 w-3.5" /> Catatan perawatan
              </p>
              <h1 className="mt-2 font-display text-[34px] font-semibold leading-[1.03] tracking-tight text-forest-deep sm:text-[46px]">
                Panduan reptil, dari yang dasar sampai yang spesifik.
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Ditulis oleh breeder dan praktisi, untuk keeper baru maupun yang sudah lama memelihara.
                Pilih topik yang paling dekat dengan kebutuhanmu.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSearchParams({}, { replace: true })}
                className={cn('chip', activeCategory === 'all' && 'chip-active')}
              >
                Semua
              </button>
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSearchParams({ kategori: category }, { replace: true })}
                  className={cn('chip', activeCategory === category && 'chip-active')}
                >
                  {articleCategoryLabels[category]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="container-page py-10 sm:py-14">
        {!featured ? (
          <EmptyState
            icon={<BookOpen className="h-6 w-6" />}
            title="Belum ada artikel di kategori ini"
            message="Tim ReptiMart sedang menyiapkan panduan baru. Sementara itu, lihat semua artikel perawatan yang sudah tersedia."
            action={
              <button type="button" onClick={() => setSearchParams({})} className="btn-primary">
                Lihat semua artikel
              </button>
            }
          />
        ) : (
          <>
            <Link to={`/care/${featured.slug}`} className="group grid overflow-hidden rounded-[26px] border border-line bg-white shadow-soft lg:grid-cols-[1.15fr_0.85fr]">
              <SafeImage
                src={featured.image}
                alt={featured.title}
                className="aspect-[16/10] h-full w-full lg:aspect-auto lg:min-h-[400px]"
                imgClassName="transition duration-700 group-hover:scale-[1.03]"
                loading="eager"
              />
              <div className="flex flex-col justify-between p-6 sm:p-8">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-moss">
                    <span className="rounded-full bg-sage-pale px-2.5 py-1">{articleCategoryLabels[featured.category]}</span>
                    <span className="inline-flex items-center gap-1 text-muted">
                      <Clock className="h-3 w-3" /> {featured.readMinutes} menit baca
                    </span>
                  </div>
                  <h2 className="mt-4 font-display text-[26px] font-semibold leading-[1.12] text-ink transition group-hover:text-forest sm:text-[34px]">
                    {featured.title}
                  </h2>
                  <p className="mt-3 text-[13px] leading-relaxed text-muted">{featured.excerpt}</p>
                </div>
                <div className="mt-6 flex items-end justify-between gap-4 border-t border-line pt-4">
                  <div>
                    <p className="text-[12px] font-semibold text-ink">{featured.author}</p>
                    <p className="mt-0.5 text-[10.5px] text-muted">{formatDate(featured.publishedAt)}</p>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-forest text-cream transition group-hover:bg-forest-deep">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </Link>

            <div className="mt-10 flex items-center justify-between gap-4 border-b border-line pb-4">
              <h2 className="font-display text-xl font-semibold text-ink">Semua panduan</h2>
              <span className="text-[11px] text-muted">{filtered.length} artikel</span>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((article) => (
                <Link
                  key={article.id}
                  to={`/care/${article.slug}`}
                  className="group flex flex-col overflow-hidden rounded-[20px] border border-line bg-white shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift"
                >
                  <SafeImage
                    src={article.image}
                    alt={article.title}
                    className="aspect-[16/10] w-full"
                    imgClassName="transition duration-500 group-hover:scale-105"
                  />
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 text-[10.5px]">
                      <span className="font-semibold text-moss">{articleCategoryLabels[article.category]}</span>
                      <span className="inline-flex items-center gap-1 text-muted">
                        <Clock className="h-3 w-3" /> {article.readMinutes} menit
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-[17px] font-semibold leading-snug text-ink transition group-hover:text-forest">
                      {article.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-[12px] leading-relaxed text-muted">{article.excerpt}</p>
                    <div className="mt-auto flex items-center justify-between border-t border-line pt-3.5 text-[10.5px] text-muted">
                      <span>{article.author}</span>
                      <span>{formatDate(article.publishedAt, { month: 'short', day: 'numeric' })}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}

        <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-[22px] border border-line bg-white p-6 shadow-soft sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sand-light text-forest">
              <PenLine className="h-4.5 w-4.5" />
            </span>
            <div>
              <h3 className="font-display text-base font-semibold text-ink">Punya pengalaman merawat reptil?</h3>
              <p className="mt-0.5 text-xs text-muted">
                Kami membuka kolaborasi tulisan untuk breeder dan keeper berpengalaman.
              </p>
            </div>
          </div>
          <a href="mailto:redaksi@reptimart.id" className="btn-secondary btn-sm shrink-0">
            Hubungi redaksi
          </a>
        </div>
      </div>
    </div>
  )
}
