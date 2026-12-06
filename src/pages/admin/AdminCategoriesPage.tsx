import { useState } from 'react'
import { FolderTree, ImageIcon, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { PageHeader } from '../../components/dashboard/PageHeader'
import { StatCard } from '../../components/dashboard/StatCard'
import { EmptyState } from '../../components/common/EmptyState'
import { Modal } from '../../components/common/Modal'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { SafeImage } from '../../components/common/SafeImage'
import { Field, Input, Textarea } from '../../components/forms/Field'
import { ImageUpload } from '../../components/forms/ImageUpload'
import type { ProductCategory } from '../../types'

export function AdminCategoriesPage() {
  const categories = useAppStore((state) => state.categories)
  const products = useAppStore((state) => state.products)
  const addCategory = useAppStore((state) => state.addCategory)
  const updateCategory = useAppStore((state) => state.updateCategory)
  const deleteCategory = useAppStore((state) => state.deleteCategory)
  const pushToast = useAppStore((state) => state.pushToast)

  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<ProductCategory | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', image: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [deleteTarget, setDeleteTarget] = useState<ProductCategory | null>(null)

  const filtered = categories.filter((category) => {
    const haystack = `${category.name} ${category.slug} ${category.description}`.toLowerCase()
    return !query.trim() || haystack.includes(query.toLowerCase())
  })

  const totalProducts = products.length
  const categoryCount = new Map<string, number>()
  products.forEach((product) => {
    categoryCount.set(product.categoryId, (categoryCount.get(product.categoryId) ?? 0) + 1)
  })

  function openAdd() {
    setEditing(null)
    setForm({ name: '', description: '', image: '' })
    setErrors({})
    setFormOpen(true)
  }

  function openEdit(category: ProductCategory) {
    setEditing(category)
    setForm({ name: category.name, description: category.description, image: category.image })
    setErrors({})
    setFormOpen(true)
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (!form.name.trim()) nextErrors.name = 'Nama kategori wajib diisi.'
    else if (form.name.trim().length < 3) nextErrors.name = 'Nama kategori minimal 3 karakter.'
    if (!form.description.trim()) nextErrors.description = 'Deskripsi kategori wajib diisi.'
    else if (form.description.trim().length < 15) nextErrors.description = 'Deskripsi minimal 15 karakter.'
    if (!form.image) nextErrors.image = 'Tambahkan gambar kategori.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    if (editing) {
      const result = updateCategory(editing.id, {
        name: form.name.trim(),
        description: form.description.trim(),
        image: form.image,
      })
      if (!result.ok) {
        pushToast('error', 'Gagal menyimpan kategori', result.error)
        return
      }
      pushToast('success', 'Kategori diperbarui', form.name.trim())
    } else {
      const result = addCategory({
        name: form.name.trim(),
        description: form.description.trim(),
        image: form.image,
      })
      if (!result.ok) {
        pushToast('error', 'Gagal menambah kategori', result.error)
        return
      }
      pushToast('success', 'Kategori ditambahkan', 'Kategori baru langsung tersedia di formulir produk.')
    }
    setFormOpen(false)
  }

  function confirmDelete() {
    if (!deleteTarget) return
    const result = deleteCategory(deleteTarget.id)
    if (!result.ok) {
      pushToast('error', 'Kategori tidak dapat dihapus', result.error)
      setDeleteTarget(null)
      return
    }
    pushToast('success', 'Kategori dihapus', `${deleteTarget.name} sudah dihapus.`)
    setDeleteTarget(null)
  }

  return (
    <div>
      <PageHeader
        title="Kategori produk"
        description="Atur kategori yang dipakai penjual. Kategori menentukan formulir detail produk."
        action={
          <button type="button" onClick={openAdd} className="btn-primary btn-sm">
            <Plus className="h-3.5 w-3.5" /> Tambah kategori
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard label="Total kategori" value={categories.length} icon={FolderTree} hint="Tersedia untuk seller" />
        <StatCard label="Total produk" value={totalProducts} icon={ImageIcon} accent="sand" hint="Di semua kategori" />
        <StatCard
          label="Kategori terpakai"
          value={[...categoryCount.keys()].length}
          icon={FolderTree}
          accent="sage"
          hint="Memiliki produk"
        />
      </div>

      <div className="mt-5 flex flex-col gap-3 rounded-[18px] border border-line bg-white p-3.5 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-[320px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari kategori"
            className="input h-9 rounded-full pl-9 text-xs"
            aria-label="Cari kategori"
          />
        </div>
        <p className="text-[10.5px] text-muted">
          Kategori dengan produk tidak dapat dihapus sebelum produk dipindahkan.
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={<FolderTree className="h-6 w-6" />}
            title="Kategori tidak ditemukan"
            message="Ubah kata kunci atau tambahkan kategori baru untuk mengelompokkan produk."
            action={
              <button type="button" onClick={openAdd} className="btn-primary">
                <Plus className="h-4 w-4" /> Tambah kategori
              </button>
            }
          />
        </div>
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((category) => {
            const count = categoryCount.get(category.id) ?? 0
            return (
              <article key={category.id} className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
                <SafeImage src={category.image} alt={category.name} className="aspect-[16/9] w-full" />
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="truncate font-display text-base font-semibold text-ink">{category.name}</h2>
                      <p className="mt-0.5 text-[10px] text-muted">/{category.slug}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-sage-pale px-2 py-0.5 text-[9.5px] font-semibold text-forest">
                      {count} produk
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-[10.5px] leading-relaxed text-muted">{category.description}</p>
                  <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5">
                    <button
                      type="button"
                      onClick={() => openEdit(category)}
                      className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-forest"
                    >
                      <Pencil className="h-3 w-3" /> Ubah
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(category)}
                      className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-red-600"
                    >
                      <Trash2 className="h-3 w-3" /> Hapus
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Ubah kategori' : 'Tambah kategori'}
        description={
          editing
            ? 'Perubahan nama dan deskripsi langsung terlihat di katalog.'
            : 'Kategori baru dapat dipakai penjual setelah disimpan.'
        }
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setFormOpen(false)}>
              Batal
            </button>
            <button type="submit" form="category-form" className="btn-primary">
              {editing ? 'Simpan perubahan' : 'Tambah kategori'}
            </button>
          </>
        }
      >
        <form id="category-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Field label="Nama kategori" htmlFor="category-name" error={errors.name} required>
            <Input
              id="category-name"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="Contoh: Aksesori"
              invalid={Boolean(errors.name)}
            />
          </Field>
          <Field
            label="Deskripsi"
            htmlFor="category-description"
            error={errors.description}
            hint="Tampil di halaman katalog dan membantu penjual memilih kategori."
            required
          >
            <Textarea
              id="category-description"
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              rows={3}
              invalid={Boolean(errors.description)}
            />
          </Field>
          <div>
            <ImageUpload
              value={form.image}
              onChange={(value) => setForm({ ...form, image: value })}
              label="Gambar kategori"
              aspect="wide"
              required
              hint="Gunakan foto yang mewakili isi kategori."
            />
            {errors.image && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.image}</p>}
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Hapus kategori ini?"
        message={`Kategori “${deleteTarget?.name}” akan dihapus permanen. Kategori yang masih memiliki produk tidak dapat dihapus.`}
        confirmLabel="Hapus kategori"
        onConfirm={confirmDelete}
      />
    </div>
  )
}
