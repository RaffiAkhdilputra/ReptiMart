import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  Info,
  Loader2,
  Package,
  Plus,
  Save,
  Store,
  Trash2,
} from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { PageHeader } from '../../components/dashboard/PageHeader'
import { EmptyState } from '../../components/common/EmptyState'
import { SafeImage } from '../../components/common/SafeImage'
import { ProductStatusBadge } from '../../components/common/StatusBadge'
import { Field, Input, Select, Textarea } from '../../components/forms/Field'
import { ImageUpload } from '../../components/forms/ImageUpload'
import type { Gender, ProductSpec } from '../../types'
import { formatIDR } from '../../lib/format'

type CategoryKind = 'reptile' | 'food' | 'cage' | 'accessory' | 'other'

const specPresets: Record<Exclude<CategoryKind, 'reptile'>, string[]> = {
  food: ['Komposisi', 'Berat bersih', 'Ukuran', 'Penyimpanan'],
  cage: ['Dimensi', 'Material', 'Ventilasi', 'Cocok untuk'],
  accessory: ['Fungsi', 'Material', 'Daya / kapasitas', 'Isi kemasan'],
  other: ['Spesifikasi 1', 'Spesifikasi 2'],
}

const genders: Gender[] = ['Jantan', 'Betina', 'Belum diketahui']

function kindFromCategory(slug?: string, name?: string): CategoryKind {
  const value = `${slug ?? ''} ${name ?? ''}`.toLowerCase()
  if (value.includes('reptil') || value.includes('live-reptiles')) return 'reptile'
  if (value.includes('pakan') || value.includes('food')) return 'food'
  if (value.includes('kandang') || value.includes('cage') || value.includes('habitat')) return 'cage'
  if (value.includes('aksesori') || value.includes('accessor')) return 'accessory'
  return 'other'
}

interface FormState {
  name: string
  categoryId: string
  sellerId: string
  price: string
  stock: string
  description: string
  status: 'active' | 'draft'
  images: string[]
  reptile: {
    species: string
    morph: string
    gender: Gender
    age: string
    size: string
    color: string
    condition: string
    temperament: string
  }
  specs: ProductSpec[]
}

function emptyReptile() {
  return {
    species: '',
    morph: '',
    gender: 'Belum diketahui' as Gender,
    age: '',
    size: '',
    color: '',
    condition: '',
    temperament: '',
  }
}

export function AdminProductFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const products = useAppStore((state) => state.products)
  const categories = useAppStore((state) => state.categories)
  const sellers = useAppStore((state) => state.sellers)
  const addProduct = useAppStore((state) => state.addProduct)
  const updateProduct = useAppStore((state) => state.updateProduct)
  const pushToast = useAppStore((state) => state.pushToast)

  const existing = id ? products.find((product) => product.id === id) : undefined
  const isEdit = Boolean(id)
  const approvedSellers = sellers.filter((seller) => seller.status === 'approved')

  const [form, setForm] = useState<FormState>(() => {
    if (existing) {
      return {
        name: existing.name,
        categoryId: existing.categoryId,
        sellerId: existing.sellerId,
        price: String(existing.price),
        stock: String(existing.stock),
        description: existing.description,
        status: existing.status === 'archived' ? 'draft' : existing.status,
        images: [existing.images[0] ?? '', existing.images[1] ?? '', existing.images[2] ?? ''],
        reptile: existing.reptile ? { ...emptyReptile(), ...existing.reptile } : emptyReptile(),
        specs: existing.specs?.length
          ? existing.specs.map((spec) => ({ ...spec }))
          : [{ label: '', value: '' }],
      }
    }
    return {
      name: '',
      categoryId: categories[0]?.id ?? '',
      sellerId: approvedSellers[0]?.id ?? '',
      price: '',
      stock: '',
      description: '',
      status: 'active',
      images: ['', '', ''],
      reptile: emptyReptile(),
      specs: [{ label: '', value: '' }],
    }
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  const category = categories.find((item) => item.id === form.categoryId)
  const kind = kindFromCategory(category?.slug, category?.name)
  const isReptile = kind === 'reptile'

  const previewPrice = Number(form.price)
  const previewStock = Number(form.stock)
  const previewSpecs = useMemo(
    () => form.specs.filter((spec) => spec.label.trim() && spec.value.trim()),
    [form.specs],
  )

  if (isEdit && !existing) {
    return (
      <div>
        <PageHeader title="Produk tidak ditemukan" />
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title="Produk tidak dapat diubah"
          message="Produk ini mungkin sudah dihapus. Kembali ke daftar produk untuk melanjutkan."
          action={
            <Link to="/admin/products" className="btn-primary">
              Kembali ke produk
            </Link>
          }
        />
      </div>
    )
  }

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function updateReptile(key: keyof FormState['reptile'], value: string) {
    setForm((current) => ({ ...current, reptile: { ...current.reptile, [key]: value } }))
  }

  function updateImage(index: number, value: string) {
    setForm((current) => ({
      ...current,
      images: current.images.map((image, imageIndex) => (imageIndex === index ? value : image)),
    }))
  }

  function handleCategory(value: string) {
    const nextCategory = categories.find((item) => item.id === value)
    const nextKind = kindFromCategory(nextCategory?.slug, nextCategory?.name)
    setForm((current) => {
      const hasFilledSpecs = current.specs.some((spec) => spec.label.trim() || spec.value.trim())
      const specs =
        !hasFilledSpecs && nextKind !== 'reptile'
          ? specPresets[nextKind].map((label) => ({ label, value: '' }))
          : current.specs
      return { ...current, categoryId: value, specs }
    })
  }

  function updateSpec(index: number, key: keyof ProductSpec, value: string) {
    setForm((current) => ({
      ...current,
      specs: current.specs.map((spec, specIndex) =>
        specIndex === index ? { ...spec, [key]: value } : spec,
      ),
    }))
  }

  function addSpec() {
    setForm((current) => ({ ...current, specs: [...current.specs, { label: '', value: '' }] }))
  }

  function removeSpec(index: number) {
    setForm((current) => ({
      ...current,
      specs: current.specs.length === 1 ? [{ label: '', value: '' }] : current.specs.filter((_, i) => i !== index),
    }))
  }

  function resetPresets() {
    if (isReptile) return
    setForm((current) => ({
      ...current,
      specs: specPresets[kind].map((label) => ({ label, value: '' })),
    }))
  }

  function validate() {
    const nextErrors: Record<string, string> = {}
    if (!form.name.trim()) nextErrors.name = 'Nama produk wajib diisi.'
    else if (form.name.trim().length < 3) nextErrors.name = 'Nama produk minimal 3 karakter.'
    if (!form.categoryId) nextErrors.categoryId = 'Pilih kategori produk.'
    if (!form.sellerId) nextErrors.sellerId = 'Pilih toko pemilik produk.'

    const price = Number(form.price)
    if (!form.price.trim()) nextErrors.price = 'Harga wajib diisi.'
    else if (!Number.isFinite(price) || price <= 0) nextErrors.price = 'Harga harus lebih dari 0.'
    else if (price > 1_000_000_000) nextErrors.price = 'Harga terlalu besar untuk demo.'

    const stock = Number(form.stock)
    if (!form.stock.trim()) nextErrors.stock = 'Stok wajib diisi.'
    else if (!Number.isInteger(stock) || stock < 0) nextErrors.stock = 'Stok harus bilangan bulat 0 atau lebih.'

    if (!form.description.trim()) nextErrors.description = 'Deskripsi wajib diisi.'
    else if (form.description.trim().length < 30) nextErrors.description = 'Deskripsi minimal 30 karakter agar pembeli mendapat gambaran jelas.'

    if (!form.images[0]) nextErrors.image = 'Unggah minimal satu foto utama.'

    if (isReptile) {
      if (!form.reptile.species.trim()) nextErrors.species = 'Spesies reptil wajib diisi.'
      if (!form.reptile.morph.trim()) nextErrors.morph = 'Morf wajib diisi.'
      if (!form.reptile.condition.trim()) nextErrors.condition = 'Kondisi kesehatan wajib diisi.'
    }

    form.specs.forEach((spec, index) => {
      const hasLabel = Boolean(spec.label.trim())
      const hasValue = Boolean(spec.value.trim())
      if (hasLabel !== hasValue) {
        nextErrors[`spec-${index}`] = 'Lengkapi label dan nilai spesifikasi.'
      }
    })

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!validate()) {
      const firstError = document.querySelector<HTMLElement>('.input-error')
      firstError?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }

    setSaving(true)
    const specs = form.specs
      .filter((spec) => spec.label.trim() && spec.value.trim())
      .map((spec) => ({ label: spec.label.trim(), value: spec.value.trim() }))

    if (isEdit && existing) {
      const result = updateProduct(existing.id, {
        categoryId: form.categoryId,
        sellerId: form.sellerId,
        name: form.name.trim(),
        price: Number(form.price),
        stock: Number(form.stock),
        description: form.description.trim(),
        images: form.images.filter(Boolean),
        status: form.status,
        reptile: isReptile
          ? {
              species: form.reptile.species.trim(),
              morph: form.reptile.morph.trim(),
              gender: form.reptile.gender,
              age: form.reptile.age.trim() || 'Belum dicatat',
              size: form.reptile.size.trim() || 'Belum dicatat',
              color: form.reptile.color.trim() || 'Sesuai foto',
              condition: form.reptile.condition.trim(),
              temperament: form.reptile.temperament.trim() || 'Belum diuji',
            }
          : undefined,
        specs: specs.length > 0 ? specs : undefined,
      })
      setSaving(false)
      if (!result.ok) {
        pushToast('error', 'Gagal menyimpan produk', result.error)
        return
      }
      pushToast('success', 'Perubahan produk tersimpan', form.name.trim())
      navigate('/admin/products')
      return
    }

    const result = addProduct({
      sellerId: form.sellerId,
      categoryId: form.categoryId,
      name: form.name.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
      description: form.description.trim(),
      images: form.images.filter(Boolean),
      status: form.status,
      reptile: isReptile
        ? {
            species: form.reptile.species.trim(),
            morph: form.reptile.morph.trim(),
            gender: form.reptile.gender,
            age: form.reptile.age.trim() || 'Belum dicatat',
            size: form.reptile.size.trim() || 'Belum dicatat',
            color: form.reptile.color.trim() || 'Sesuai foto',
            condition: form.reptile.condition.trim(),
            temperament: form.reptile.temperament.trim() || 'Belum diuji',
          }
        : undefined,
      specs: specs.length > 0 ? specs : undefined,
    })
    setSaving(false)
    if (!result.ok) {
      pushToast('error', 'Gagal menambahkan produk', result.error)
      return
    }
    pushToast(
      'success',
      'Produk berhasil ditambahkan',
      form.status === 'active'
        ? 'Produk aktif dan sudah tampil di katalog.'
        : 'Produk tersimpan sebagai draf dan belum tampil di katalog.',
    )
    navigate('/admin/products')
  }

  return (
    <div>
      <PageHeader
        title={isEdit ? 'Ubah produk' : 'Tambah produk'}
        description={
          isEdit
            ? 'Perbarui detail, harga, stok, dan status tayang produk.'
            : 'Isi detail produk sesuai kategori. Formulir menyesuaikan bidang yang dibutuhkan.'
        }
        action={
          <Link to="/admin/products" className="btn-secondary btn-sm">
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali
          </Link>
        }
      />

      <form onSubmit={handleSubmit} noValidate>
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_330px] xl:items-start">
          <div className="space-y-5">
            <section className="rounded-[22px] border border-line bg-white p-5 shadow-soft sm:p-6">
              <div className="flex items-center gap-2">
                <Store className="h-4 w-4 text-moss" />
                <h2 className="font-display text-lg font-semibold text-ink">Toko &amp; informasi dasar</h2>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field
                  label="Nama produk"
                  htmlFor="product-name"
                  error={errors.name}
                  className="sm:col-span-2"
                  required
                >
                  <Input
                    id="product-name"
                    value={form.name}
                    onChange={(event) => update('name', event.target.value)}
                    placeholder="Contoh: Leopard Gecko Mack Snow"
                    invalid={Boolean(errors.name)}
                  />
                </Field>
                <Field
                  label="Toko pemilik"
                  htmlFor="product-seller"
                  error={errors.sellerId}
                  hint="Produk ditayangkan atas nama toko ini."
                  required
                >
                  <Select
                    id="product-seller"
                    value={form.sellerId}
                    onChange={(event) => update('sellerId', event.target.value)}
                    invalid={Boolean(errors.sellerId)}
                  >
                    <option value="">Pilih toko</option>
                    {approvedSellers.map((seller) => (
                      <option key={seller.id} value={seller.id}>
                        {seller.storeName}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field
                  label="Status tayang"
                  htmlFor="product-status"
                  hint={form.status === 'active' ? 'Tampil di katalog publik.' : 'Hanya terlihat oleh admin.'}
                >
                  <div className="grid grid-cols-2 gap-2" id="product-status">
                    {[
                      { value: 'active' as const, label: 'Aktif' },
                      { value: 'draft' as const, label: 'Draf' },
                    ].map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => update('status', option.value)}
                        className={
                          form.status === option.value
                            ? 'rounded-xl border-2 border-forest bg-sage-pale/50 px-3 py-2.5 text-xs font-semibold text-forest'
                            : 'rounded-xl border border-line bg-white px-3 py-2.5 text-xs font-medium text-muted transition hover:border-sage'
                        }
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </Field>
                <Field label="Kategori" htmlFor="product-category" error={errors.categoryId} required>
                  <Select
                    id="product-category"
                    value={form.categoryId}
                    onChange={(event) => handleCategory(event.target.value)}
                    invalid={Boolean(errors.categoryId)}
                  >
                    <option value="">Pilih kategori</option>
                    {categories.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Harga (Rp)" htmlFor="product-price" error={errors.price} required>
                  <Input
                    id="product-price"
                    value={form.price}
                    onChange={(event) => update('price', event.target.value.replace(/[^\d]/g, ''))}
                    placeholder="1250000"
                    inputMode="numeric"
                    invalid={Boolean(errors.price)}
                  />
                </Field>
                <Field label="Stok" htmlFor="product-stock" error={errors.stock} required>
                  <Input
                    id="product-stock"
                    value={form.stock}
                    onChange={(event) => update('stock', event.target.value.replace(/[^\d]/g, ''))}
                    placeholder="4"
                    inputMode="numeric"
                    invalid={Boolean(errors.stock)}
                  />
                </Field>
                <Field
                  label="Deskripsi"
                  htmlFor="product-description"
                  error={errors.description}
                  hint="Jelaskan kondisi, kelengkapan, dan info perawatan singkat."
                  className="sm:col-span-2"
                  required
                >
                  <Textarea
                    id="product-description"
                    value={form.description}
                    onChange={(event) => update('description', event.target.value)}
                    placeholder="Ceritakan kondisi produk, asal, dan hal yang perlu diketahui pembeli..."
                    rows={5}
                    invalid={Boolean(errors.description)}
                  />
                </Field>
              </div>
            </section>

            <section className="rounded-[22px] border border-line bg-white p-5 shadow-soft sm:p-6">
              <div>
                <h2 className="font-display text-lg font-semibold text-ink">Foto produk</h2>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Foto pertama menjadi sampul katalog. Gunakan pencahayaan terang dan latar bersih.
                </p>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {form.images.map((image, index) => (
                  <ImageUpload
                    key={index}
                    value={image}
                    onChange={(value) => updateImage(index, value)}
                    label={index === 0 ? 'Foto utama' : `Foto ${index + 1} (opsional)`}
                    aspect="square"
                    required={index === 0}
                    hint={index === 0 ? undefined : 'Tambahan sudut atau detail.'}
                  />
                ))}
              </div>
              {errors.image && (
                <p data-error="true" className="mt-2 text-xs font-medium text-red-600">
                  {errors.image}
                </p>
              )}
            </section>

            {isReptile && (
              <section className="rounded-[22px] border border-line bg-white p-5 shadow-soft sm:p-6">
                <div>
                  <h2 className="font-display text-lg font-semibold text-ink">Detail reptil</h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    Informasi ini tampil di halaman produk dan membantu pembeli memilih dengan tepat.
                  </p>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field label="Spesies" htmlFor="reptile-species" error={errors.species} required>
                    <Input
                      id="reptile-species"
                      value={form.reptile.species}
                      onChange={(event) => updateReptile('species', event.target.value)}
                      placeholder="Contoh: Leopard Gecko"
                      invalid={Boolean(errors.species)}
                    />
                  </Field>
                  <Field label="Morf" htmlFor="reptile-morph" error={errors.morph} required>
                    <Input
                      id="reptile-morph"
                      value={form.reptile.morph}
                      onChange={(event) => updateReptile('morph', event.target.value)}
                      placeholder="Contoh: Mack Snow"
                      invalid={Boolean(errors.morph)}
                    />
                  </Field>
                  <Field label="Jenis kelamin" htmlFor="reptile-gender" required>
                    <Select
                      id="reptile-gender"
                      value={form.reptile.gender}
                      onChange={(event) => updateReptile('gender', event.target.value)}
                    >
                      {genders.map((gender) => (
                        <option key={gender} value={gender}>
                          {gender}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Usia" htmlFor="reptile-age" hint="Contoh: 8 bulan">
                    <Input
                      id="reptile-age"
                      value={form.reptile.age}
                      onChange={(event) => updateReptile('age', event.target.value)}
                      placeholder="8 bulan"
                    />
                  </Field>
                  <Field label="Ukuran" htmlFor="reptile-size" hint="Panjang total, contoh: 20 cm">
                    <Input
                      id="reptile-size"
                      value={form.reptile.size}
                      onChange={(event) => updateReptile('size', event.target.value)}
                      placeholder="20 cm"
                    />
                  </Field>
                  <Field label="Warna" htmlFor="reptile-color">
                    <Input
                      id="reptile-color"
                      value={form.reptile.color}
                      onChange={(event) => updateReptile('color', event.target.value)}
                      placeholder="Putih keperakan dengan bintik hitam"
                    />
                  </Field>
                  <Field
                    label="Kondisi kesehatan"
                    htmlFor="reptile-condition"
                    error={errors.condition}
                    className="sm:col-span-2"
                    required
                  >
                    <Textarea
                      id="reptile-condition"
                      value={form.reptile.condition}
                      onChange={(event) => updateReptile('condition', event.target.value)}
                      placeholder="Sehat, makan aktif, sudah berganti kulit normal..."
                      rows={3}
                      invalid={Boolean(errors.condition)}
                    />
                  </Field>
                  <Field label="Temperamen" htmlFor="reptile-temperament" className="sm:col-span-2">
                    <Input
                      id="reptile-temperament"
                      value={form.reptile.temperament}
                      onChange={(event) => updateReptile('temperament', event.target.value)}
                      placeholder="Tenang, mudah ditangani"
                    />
                  </Field>
                </div>
              </section>
            )}

            {!isReptile && (
              <section className="rounded-[22px] border border-line bg-white p-5 shadow-soft sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-ink">Spesifikasi produk</h2>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      {kind === 'food'
                        ? 'Isi komposisi, berat, dan cara penyimpanan pakan.'
                        : kind === 'cage'
                          ? 'Isi dimensi, material, dan jenis ventilasi kandang.'
                          : 'Tambahkan detail teknis yang membantu pembeli.'}
                    </p>
                  </div>
                  <button type="button" onClick={resetPresets} className="btn-ghost btn-sm">
                    Gunakan label umum
                  </button>
                </div>
                <div className="mt-4 space-y-2.5">
                  {form.specs.map((spec, index) => (
                    <div key={index} data-error={Boolean(errors[`spec-${index}`])}>
                      <div className="flex items-start gap-2">
                        <Input
                          value={spec.label}
                          onChange={(event) => updateSpec(index, 'label', event.target.value)}
                          placeholder="Label, contoh: Material"
                          aria-label={`Label spesifikasi ${index + 1}`}
                          invalid={Boolean(errors[`spec-${index}`])}
                          className="sm:max-w-[190px]"
                        />
                        <Input
                          value={spec.value}
                          onChange={(event) => updateSpec(index, 'value', event.target.value)}
                          placeholder="Nilai, contoh: Kaca 5 mm"
                          aria-label={`Nilai spesifikasi ${index + 1}`}
                          invalid={Boolean(errors[`spec-${index}`])}
                        />
                        <button
                          type="button"
                          onClick={() => removeSpec(index)}
                          className="mt-0.5 flex h-11 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-red-50 hover:text-red-600"
                          aria-label="Hapus spesifikasi"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      {errors[`spec-${index}`] && (
                        <p className="mt-1 text-xs font-medium text-red-600">{errors[`spec-${index}`]}</p>
                      )}
                    </div>
                  ))}
                </div>
                <button type="button" onClick={addSpec} className="btn-secondary btn-sm mt-3">
                  <Plus className="h-3.5 w-3.5" /> Tambah baris
                </button>
              </section>
            )}

            <div className="flex items-start gap-2.5 rounded-2xl border border-line bg-sage-pale/30 p-4">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
              <p className="text-[11px] leading-relaxed text-forest/80">
                {saving
                  ? 'Menyimpan perubahan produk...'
                  : 'Produk aktif hanya terlihat publik jika tokonya terverifikasi. Draf tidak tampil di katalog.'}
              </p>
            </div>
          </div>

          <aside className="space-y-4 xl:sticky xl:top-[88px]">
            <div className="rounded-[22px] border border-line bg-white p-4 shadow-soft">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-ink">Pratinjau kartu</h2>
                <ProductStatusBadge status={form.status} />
              </div>
              <div className="mt-3">
                <SafeImage
                  src={form.images[0] || undefined}
                  alt="Pratinjau foto produk"
                  className="aspect-[4/3] w-full rounded-xl"
                />
              </div>
              <p className="mt-3 text-[10px] font-semibold text-moss">
                {sellers.find((seller) => seller.id === form.sellerId)?.storeName ?? category?.name ?? 'Kategori'}
              </p>
              <h3 className="mt-1 line-clamp-2 font-display text-[15px] font-semibold leading-snug text-ink">
                {form.name.trim() || 'Nama produk'}
              </h3>
              {isReptile && (
                <p className="mt-1 text-[10.5px] text-muted">
                  {form.reptile.gender} · {form.reptile.age || 'Usia belum diisi'}
                </p>
              )}
              <div className="mt-3 flex items-end justify-between border-t border-line pt-3">
                <p className="font-display text-lg font-bold text-forest">
                  {Number.isFinite(previewPrice) && previewPrice > 0 ? formatIDR(previewPrice) : 'Rp0'}
                </p>
                <p className="text-[10px] text-muted">
                  {Number.isFinite(previewStock) && previewStock > 0 ? `Stok ${previewStock}` : 'Stok habis'}
                </p>
              </div>
              {previewSpecs.length > 0 && (
                <ul className="mt-3 space-y-1.5 border-t border-line pt-3">
                  {previewSpecs.slice(0, 4).map((spec, index) => (
                    <li key={index} className="flex justify-between gap-2 text-[10px]">
                      <span className="text-muted">{spec.label}</span>
                      <span className="text-right font-medium text-ink">{spec.value}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-[22px] border border-line bg-white p-4 shadow-soft">
              <button type="submit" disabled={saving} className="btn-primary w-full">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {saving ? 'Menyimpan...' : isEdit ? 'Simpan perubahan' : 'Simpan produk'}
              </button>
              <Link to="/admin/products" className="btn-secondary mt-2 w-full">
                Batal
              </Link>
              <div className="mt-3 flex items-start gap-2 text-[10px] leading-relaxed text-muted">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-moss" />
                Perubahan langsung tersimpan di localStorage demo.
              </div>
            </div>
          </aside>
        </div>
      </form>
    </div>
  )
}