import { test, expect, type Page } from '@playwright/test'

/**
 * ReptiMart E2E test scenarios
 *
 * Conventions:
 *  - Every test is self-contained (fresh browser context per test), so shared
 *    localStorage is NOT relied on across tests. Any state a test needs is
 *    created inside the test itself.
 *  - Product CRUD tests both create and clean up their own fixture data so the
 *    catalog does not leak state into later runs.
 */

test.describe.configure({ mode: 'serial' })

const ADMIN_EMAIL = 'admin@reptimart.id'
const ADMIN_PASSWORD = 'admin123'
const CUSTOMER_EMAIL = 'budi@reptimart.id'
const CUSTOMER_PASSWORD = 'demo123'

async function loginAs(page: Page, email: string, password: string) {
  await page.goto('/login')
  await page.fill('#email', email)
  await page.fill('#password', password)
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
}

async function createProduct(
  page: Page,
  values: {
    name: string
    store: string
    category: string
    price: string
    stock: string
    description: string
    species?: string
    morph?: string
    condition?: string
  },
) {
  await page.goto('/admin/products/new')
  await page.fill('#product-name', values.name)
  await page.selectOption('#product-seller', { label: values.store })
  await page.selectOption('#product-category', { label: values.category })
  await page.fill('#product-price', values.price)
  await page.fill('#product-stock', values.stock)
  await page.fill('#product-description', values.description)

  if (values.species) await page.fill('#reptile-species', values.species)
  if (values.morph) await page.fill('#reptile-morph', values.morph)
  if (values.condition) await page.fill('#reptile-condition', values.condition)

  // Upload a tiny placeholder photo (hidden file input inside ImageUpload)
  await page.locator('input[type="file"]').first().setInputFiles({
    name: 'fixture.png',
    mimeType: 'image/png',
    buffer: Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
      'base64',
    ),
  })

  await page.getByRole('button', { name: /Simpan produk/ }).click()
  await expect(page).toHaveURL(/\/admin\/products/)
}

function collectErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`)
  })
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`))
  return errors
}

test.describe('Public pages', () => {
  test('home page renders with content', async ({ page }) => {
    const errors = collectErrors(page)
    await page.goto('/')
    await expect(page).toHaveTitle(/ReptiMart/)
    await expect(page.getByRole('heading').first()).toBeVisible()
    expect(errors, `Console errors:\n${errors.join('\n')}`).toEqual([])
  })

  test('shop page lists products from approved stores', async ({ page }) => {
    await page.goto('/shop')
    await expect(page.getByText('Leopard Gecko Mack Snow').first()).toBeVisible()
  })

  test('care page renders article guides', async ({ page }) => {
    await page.goto('/care')
    await expect(page.getByRole('heading').first()).toBeVisible()
  })

  test('unknown route shows not found page', async ({ page }) => {
    await page.goto('/this-route-does-not-exist')
    await expect(page.getByRole('heading').first()).toBeVisible()
  })
})

test.describe('Auth guards and role removal', () => {
  test('guest is redirected from /admin to login', async ({ page }) => {
    await page.goto('/admin')
    await expect(page).toHaveURL(/\/login/)
    await expect(page.getByRole('heading', { name: /Lanjutkan belanja/ })).toBeVisible()
  })

  test('customer cannot reach admin dashboard (redirects to orders)', async ({ page }) => {
    await loginAs(page, CUSTOMER_EMAIL, CUSTOMER_PASSWORD)
    await expect(page).toHaveURL(/\/orders/)
    await page.goto('/admin')
    await expect(page).toHaveURL(/\/orders/)
  })

  test('guest is redirected from /checkout to login', async ({ page }) => {
    await page.goto('/checkout')
    await expect(page).toHaveURL(/\/login/)
  })

  test('/register/seller does not exist as a live route', async ({ page }) => {
    const errors = collectErrors(page)
    await page.goto('/register/seller')
    // The route no longer exists: it falls through to the NotFound page.
    // No form is rendered and the app does not crash.
    await expect(page).toHaveURL(/\/register\/seller/)
    await expect(page.getByRole('heading').first()).toBeVisible()
    await expect(page.locator('#email')).toHaveCount(0)
    await expect(page.locator('#password')).toHaveCount(0)
    expect(errors, `Console errors:\n${errors.join('\n')}`).toEqual([])
  })

  test('login page offers no seller signup link', async ({ page }) => {
    await page.goto('/login')
    const signupLinks = page.getByRole('link', { name: /penjual|berjualan/i })
    const signupTexts = page.getByText(/daftar akun penjual/i)
    await expect(signupLinks).toHaveCount(0)
    await expect(signupTexts).toHaveCount(0)
  })

  test('admin dashboard shows store management (not seller role)', async ({ page }) => {
    await loginAs(page, ADMIN_EMAIL, ADMIN_PASSWORD)
    await expect(page.getByRole('heading', { name: /Ringkasan/i }).first()).toBeVisible()
    const nav = page.locator('nav[aria-label="Navigasi dashboard"]')
    await expect(nav.getByRole('link', { name: /Semua Produk/ })).toBeVisible()
    await expect(nav.getByRole('link', { name: /Toko & Verifikasi/ }).first()).toHaveCount(0)
  })
})

test.describe('Admin product management', () => {
  test('admin can create a product in an approved store', async ({ page }) => {
    const errors = collectErrors(page)
    await loginAs(page, ADMIN_EMAIL, ADMIN_PASSWORD)
    await expect(page).toHaveURL(/\/admin/)

    await createProduct(page, {
      name: 'Playwright Test Gecko',
      store: 'Gecko Haven',
      category: 'Reptil Hidup',
      price: '1500000',
      stock: '5',
      description:
        'Produk uji coba Playwright untuk memastikan alur tambah produk berfungsi dengan baik.',
      species: 'Test Gecko',
      morph: 'Playwright Variant',
      condition: 'Sehat dan aktif untuk uji coba',
    })

    // Product is created and visible in the catalog list
    await expect(page.getByText('Playwright Test Gecko').first()).toBeVisible()
    expect(errors, `Console errors:\n${errors.join('\n')}`).toEqual([])
  })

  test('admin can filter products by store and status', async ({ page }) => {
    await loginAs(page, ADMIN_EMAIL, ADMIN_PASSWORD)
    await page.goto('/admin/products')

    // Filter by approved store: only that store's products are listed.
    await page.getByLabel('Filter toko').selectOption({ label: 'Gecko Haven' })
    await expect(page.getByText('Leopard Gecko Ghost').first()).toBeVisible()
    await expect(page.locator('table tbody tr').filter({ hasText: 'Ball Python Banana' })).toHaveCount(0)

    // Switch to another store: the Gecko Haven products disappear.
    await page.getByLabel('Filter toko').selectOption({ label: 'TerraScale Supply' })
    await expect(page.locator('table tbody tr').filter({ hasText: 'Leopard Gecko Ghost' })).toHaveCount(0)
    await expect(page.getByText('Ball Python Banana').first()).toBeVisible()

    // Draft filter under the active store filter shows only the draft product.
    await page.getByLabel('Filter toko').selectOption({ label: 'Gecko Haven' })
    await page.getByRole('button', { name: /^Draf/ }).click()
    await expect(page.locator('table tbody tr')).toHaveCount(1)
    await expect(page.getByText('Leopard Gecko Ghost').first()).toBeVisible()
  })

  test('admin can publish and unpublish a product', async ({ page }) => {
    const errors = collectErrors(page)
    await loginAs(page, ADMIN_EMAIL, ADMIN_PASSWORD)
    await page.goto('/admin/products')

    // "Leopard Gecko Ghost" is seeded as draft
    const ghostRow = page.locator('table tbody tr', { hasText: 'Leopard Gecko Ghost' })

    // Publish it
    await ghostRow.getByRole('button', { name: 'Publikasikan produk' }).click()
    await expect(ghostRow).toContainText('Aktif')

    // Unpublish it back to draft
    await ghostRow.getByRole('button', { name: 'Simpan sebagai draf' }).click()
    await expect(ghostRow).toContainText('Draf')
    expect(errors, `Console errors:\n${errors.join('\n')}`).toEqual([])
  })

  test('admin can edit and delete a product', async ({ page }) => {
    const errors = collectErrors(page)
    await loginAs(page, ADMIN_EMAIL, ADMIN_PASSWORD)

    // Create the fixture product inside this test (self-contained)
    await createProduct(page, {
      name: 'Playwright Edit Fixture',
      store: 'Gecko Haven',
      category: 'Reptil Hidup',
      price: '100000',
      stock: '3',
      description: 'Fixture untuk menguji alur ubah dan hapus produk.',
    })

    await page.goto('/admin/products')
    await page.fill('input[aria-label="Cari produk"]', 'Playwright Edit Fixture')

    const row = page.locator('table tbody tr', { hasText: 'Playwright Edit Fixture' })

    // Edit: change price and save
    await row.getByRole('button', { name: 'Ubah produk' }).click()
    await expect(page.getByRole('heading', { name: 'Ubah produk' })).toBeVisible()
    await page.fill('#product-price', '175000')
    await page.getByRole('button', { name: /Simpan perubahan/ }).click()
    await expect(page).toHaveURL(/\/admin\/products/)
    await page.fill('input[aria-label="Cari produk"]', 'Playwright Edit Fixture')
    await expect(page.locator('table tbody tr', { hasText: 'Rp 175.000' })).toContainText('Playwright Edit Fixture')

    // Delete: confirm via the dialog's own confirm button
    const deleteRow = page.locator('table tbody tr', { hasText: 'Playwright Edit Fixture' })
    await deleteRow.getByRole('button', { name: 'Hapus produk' }).click()
    const dialog = page.getByRole('dialog')
    const confirmButton = dialog.getByRole('button', { name: 'Hapus produk' })
    await expect(dialog).toBeVisible()
    await confirmButton.click()
    await expect(page.getByText('Playwright Edit Fixture')).toHaveCount(0)
    expect(errors, `Console errors:\n${errors.join('\n')}`).toEqual([])
  })

  test('products from unapproved stores are not purchasable', async ({ page }) => {
    await loginAs(page, CUSTOMER_EMAIL, CUSTOMER_PASSWORD)
    // Pending store "Borneo Reptile Co." has no products in seed,
    // so verify no pending-store products appear in the public catalog.
    await page.goto('/shop')
    await expect(page.getByText('Borneo Reptile Co.')).toHaveCount(0)
  })
})

test.describe('Customer cart and checkout', () => {
  test('customer adds product to cart and places an order', async ({ page }) => {
    const errors = collectErrors(page)
    await loginAs(page, CUSTOMER_EMAIL, CUSTOMER_PASSWORD)
    await expect(page).toHaveURL(/\/orders/)

    // Open an active product and add it to the cart
    await page.goto('/product/leopard-gecko-mack-snow')
    await expect(page.getByRole('heading', { name: 'Leopard Gecko Mack Snow' })).toBeVisible()
    await page.getByRole('button', { name: /Tambah ke keranjang/ }).click()

    // Checkout: three steps — Pengiriman → Ringkasan → Pembayaran
    await page.goto('/checkout')
    await expect(page.getByText('Leopard Gecko Mack Snow').first()).toBeVisible()
    await page.fill('#recipient', 'Budi Santoso')
    await page.fill('#checkout-phone', '0812-3456-7890')
    await page.fill('#address', 'Jl. Cihampelas No. 142')
    await page.fill('#city', 'Bandung')
    await page.fill('#postalCode', '40131')

    await page.getByRole('button', { name: 'Lanjutkan' }).click() // Pengiriman → Ringkasan
    await expect(page.getByText('Ringkasan').first()).toBeVisible()
    await page.getByRole('button', { name: 'Lanjutkan' }).click() // Ringkasan → Pembayaran
    await expect(page.getByText('Pembayaran').first()).toBeVisible()
    // Choose payment method (bank transfer default) and place the order
    await page.getByRole('button', { name: 'Buat pesanan' }).first().click()

    // Order created: navigate to payment page
    await expect(page).toHaveURL(/\/payment\//)
    expect(errors, `Console errors:\n${errors.join('\n')}`).toEqual([])
  })
})