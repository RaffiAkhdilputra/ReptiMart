import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  Article,
  CartItem,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductCategory,
  ProductDraft,
  Role,
  Seller,
  SellerProfileInput,
  ShippingInfo,
  Toast,
  ToastKind,
  User,
} from '../types'
import { seedData } from '../data/seed'
import { slugify, uid } from '../lib/format'

interface AuthResult {
  ok: boolean
  error?: string
  role?: Role
}

interface ActionResult {
  ok: boolean
  error?: string
}

interface PlaceOrderResult extends ActionResult {
  orderId?: string
}

interface RegisterCustomerInput {
  name: string
  email: string
  phone: string
  password: string
}

interface ProfileInput {
  name: string
  phone: string
  city: string
  address: string
}

interface AppState {
  users: User[]
  sellers: Seller[]
  products: Product[]
  categories: ProductCategory[]
  orders: Order[]
  articles: Article[]
  cart: CartItem[]
  currentUserId: string | null
  toasts: Toast[]

  login: (email: string, password: string) => AuthResult
  logout: () => void
  registerCustomer: (input: RegisterCustomerInput) => AuthResult
  registerSeller: (input: SellerProfileInput) => AuthResult
  updateProfile: (input: ProfileInput) => ActionResult
  updateSellerProfile: (sellerId: string, input: Partial<Seller>) => ActionResult
  requestSellerReverification: () => ActionResult

  addToCart: (productId: string, quantity?: number) => ActionResult
  updateCartQty: (productId: string, quantity: number) => ActionResult
  removeFromCart: (productId: string) => void
  clearCart: () => void
  placeOrder: (shipping: ShippingInfo, method: PaymentMethod) => PlaceOrderResult
  submitPayment: (
    orderId: string,
    proofImage: string,
    senderName: string,
    senderBank: string,
  ) => ActionResult
  verifyPayment: (orderId: string, approve: boolean, reason?: string) => ActionResult
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => ActionResult

  addProduct: (draft: ProductDraft) => ActionResult & { productId?: string }
  updateProduct: (id: string, patch: Partial<Product>) => ActionResult
  deleteProduct: (id: string) => ActionResult

  approveSeller: (sellerId: string) => ActionResult
  rejectSeller: (sellerId: string, reason: string) => ActionResult
  toggleUserActive: (userId: string) => ActionResult

  addCategory: (input: Pick<ProductCategory, 'name' | 'description' | 'image'>) => ActionResult
  updateCategory: (id: string, patch: Partial<Omit<ProductCategory, 'id'>>) => ActionResult
  deleteCategory: (id: string) => ActionResult

  saveArticle: (article: Partial<Article> & Pick<Article, 'title' | 'category'>) => ActionResult & {
    articleId?: string
  }
  deleteArticle: (id: string) => ActionResult
  toggleArticlePublished: (id: string) => ActionResult

  pushToast: (kind: ToastKind, title: string, message?: string) => void
  dismissToast: (id: string) => void
}

function nowIso() {
  return new Date().toISOString()
}

function makeOrderId() {
  const date = new Date()
  const stamp = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(
    date.getDate(),
  ).padStart(2, '0')}`
  return `RM-${stamp}-${String(Math.floor(1000 + Math.random() * 9000))}`
}

function uniqueSlug(base: string, taken: string[]) {
  const slug = slugify(base)
  if (!taken.includes(slug)) return slug
  return `${slug}-${Math.random().toString(36).slice(2, 5)}`
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      users: seedData.users,
      sellers: seedData.sellers,
      products: seedData.products,
      categories: seedData.categories,
      orders: seedData.orders,
      articles: seedData.articles,
      cart: [],
      currentUserId: null,
      toasts: [],

      login: (email, password) => {
        const normalized = email.trim().toLowerCase()
        const user = get().users.find((candidate) => candidate.email.toLowerCase() === normalized)
        if (!user || user.password !== password) {
          return { ok: false, error: 'Email atau kata sandi tidak sesuai.' }
        }
        if (!user.active) {
          return {
            ok: false,
            error: 'Akun ini sedang dinonaktifkan. Hubungi admin ReptiMart untuk bantuan.',
          }
        }
        if (user.role === 'seller' && user.sellerId) {
          const seller = get().sellers.find((candidate) => candidate.id === user.sellerId)
          if (seller?.status === 'rejected') {
            set({ currentUserId: user.id })
            return { ok: true, role: user.role }
          }
        }
        set({ currentUserId: user.id })
        return { ok: true, role: user.role }
      },

      logout: () => set({ currentUserId: null }),

      registerCustomer: ({ name, email, phone, password }) => {
        const normalized = email.trim().toLowerCase()
        if (get().users.some((user) => user.email.toLowerCase() === normalized)) {
          return { ok: false, error: 'Email sudah terdaftar. Gunakan email lain atau masuk.' }
        }
        const user: User = {
          id: uid('usr'),
          name: name.trim(),
          email: normalized,
          password,
          role: 'customer',
          phone,
          active: true,
          createdAt: nowIso(),
        }
        set((state) => ({ users: [...state.users, user], currentUserId: user.id }))
        return { ok: true, role: 'customer' }
      },

      registerSeller: (input) => {
        const normalized = input.email.trim().toLowerCase()
        if (get().users.some((user) => user.email.toLowerCase() === normalized)) {
          return { ok: false, error: 'Email sudah terdaftar. Gunakan email lain atau masuk.' }
        }
        const userId = uid('usr')
        const sellerId = uid('sel')
        const user: User = {
          id: userId,
          name: input.ownerName.trim(),
          email: normalized,
          password: input.password,
          role: 'seller',
          phone: input.phone,
          city: input.city,
          active: true,
          createdAt: nowIso(),
          sellerId,
        }
        const seller: Seller = {
          id: sellerId,
          userId,
          ownerName: input.ownerName.trim(),
          storeName: input.storeName.trim(),
          email: normalized,
          phone: input.phone,
          city: input.city,
          description: input.description,
          logo: input.logo,
          status: 'pending',
          appliedAt: nowIso(),
        }
        set((state) => ({
          users: [...state.users, user],
          sellers: [...state.sellers, seller],
          currentUserId: user.id,
        }))
        return { ok: true, role: 'seller' }
      },

      updateProfile: (input) => {
        const userId = get().currentUserId
        if (!userId) return { ok: false, error: 'Sesi berakhir. Silakan masuk kembali.' }
        set((state) => ({
          users: state.users.map((user) => (user.id === userId ? { ...user, ...input } : user)),
        }))
        return { ok: true }
      },

      updateSellerProfile: (sellerId, input) => {
        set((state) => ({
          sellers: state.sellers.map((seller) =>
            seller.id === sellerId ? { ...seller, ...input } : seller,
          ),
        }))
        return { ok: true }
      },

      requestSellerReverification: () => {
        const user = get().users.find((candidate) => candidate.id === get().currentUserId)
        if (!user?.sellerId) return { ok: false, error: 'Akun penjual tidak ditemukan.' }
        set((state) => ({
          sellers: state.sellers.map((seller) =>
            seller.id === user.sellerId
              ? {
                  ...seller,
                  status: 'pending',
                  appliedAt: nowIso(),
                  rejectionReason: undefined,
                  verifiedAt: undefined,
                }
              : seller,
          ),
        }))
        return { ok: true }
      },

      addToCart: (productId, quantity = 1) => {
        const state = get()
        const product = state.products.find((candidate) => candidate.id === productId)
        if (!product) return { ok: false, error: 'Produk tidak ditemukan.' }
        const seller = state.sellers.find((candidate) => candidate.id === product.sellerId)
        if (!seller || seller.status !== 'approved') {
          return { ok: false, error: 'Produk ini belum dapat dibeli karena penjual belum terverifikasi.' }
        }
        if (product.status !== 'active' || product.stock <= 0) {
          return { ok: false, error: 'Stok produk ini sedang tidak tersedia.' }
        }
        const existing = state.cart.find((item) => item.productId === productId)
        const nextQty = (existing?.quantity ?? 0) + quantity
        if (nextQty > product.stock) {
          return { ok: false, error: `Stok tersedia hanya ${product.stock} unit.` }
        }
        set({
          cart: existing
            ? state.cart.map((item) =>
                item.productId === productId ? { ...item, quantity: nextQty } : item,
              )
            : [...state.cart, { productId, quantity }],
        })
        return { ok: true }
      },

      updateCartQty: (productId, quantity) => {
        const product = get().products.find((candidate) => candidate.id === productId)
        if (!product) return { ok: false, error: 'Produk tidak ditemukan.' }
        if (quantity < 1) return { ok: false, error: 'Jumlah minimal 1 unit.' }
        if (quantity > product.stock) {
          return { ok: false, error: `Stok tersedia hanya ${product.stock} unit.` }
        }
        set((state) => ({
          cart: state.cart.map((item) => (item.productId === productId ? { ...item, quantity } : item)),
        }))
        return { ok: true }
      },

      removeFromCart: (productId) =>
        set((state) => ({ cart: state.cart.filter((item) => item.productId !== productId) })),

      clearCart: () => set({ cart: [] }),

      placeOrder: (shipping, method) => {
        const state = get()
        const user = state.users.find((candidate) => candidate.id === state.currentUserId)
        if (!user) return { ok: false, error: 'Silakan masuk terlebih dahulu.' }
        if (state.cart.length === 0) return { ok: false, error: 'Keranjang masih kosong.' }

        const items = state.cart.map((cartItem) => {
          const product = state.products.find((candidate) => candidate.id === cartItem.productId)
          if (!product) throw new Error('Ada produk di keranjang yang sudah tidak tersedia.')
          const seller = state.sellers.find((candidate) => candidate.id === product.sellerId)
          if (!seller || seller.status !== 'approved') {
            throw new Error(`${product.name} berasal dari penjual yang belum terverifikasi.`)
          }
          if (cartItem.quantity > product.stock) {
            throw new Error(`Stok ${product.name} tinggal ${product.stock} unit.`)
          }
          return {
            productId: product.id,
            sellerId: product.sellerId,
            name: product.name,
            image: product.images[0],
            price: product.price,
            quantity: cartItem.quantity,
          }
        })

        const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
        const orderId = makeOrderId()
        const createdAt = nowIso()
        const order: Order = {
          id: orderId,
          customerId: user.id,
          customerName: user.name,
          items,
          shipping,
          subtotal,
          shippingCost: 0,
          total: subtotal,
          payment: { method, amount: subtotal, status: 'unpaid' },
          status: 'pending_payment',
          createdAt,
          updatedAt: createdAt,
          timeline: [{ status: 'pending_payment', at: createdAt, note: 'Pesanan dibuat.' }],
        }

        set({
          orders: [order, ...state.orders],
          products: state.products.map((product) => {
            const purchased = items.find((item) => item.productId === product.id)
            if (!purchased) return product
            return {
              ...product,
              stock: Math.max(0, product.stock - purchased.quantity),
              sold: product.sold + purchased.quantity,
            }
          }),
          cart: [],
        })
        return { ok: true, orderId }
      },

      submitPayment: (orderId, proofImage, senderName, senderBank) => {
        const state = get()
        const order = state.orders.find((candidate) => candidate.id === orderId)
        if (!order) return { ok: false, error: 'Pesanan tidak ditemukan.' }
        if (order.customerId !== state.currentUserId) {
          return { ok: false, error: 'Kamu tidak memiliki akses ke pesanan ini.' }
        }
        if (order.status !== 'pending_payment') {
          return { ok: false, error: 'Pesanan ini tidak lagi menunggu pembayaran.' }
        }
        const submittedAt = nowIso()
        set({
          orders: state.orders.map((candidate) =>
            candidate.id === orderId
              ? {
                  ...candidate,
                  updatedAt: submittedAt,
                  payment: {
                    ...candidate.payment,
                    status: 'awaiting_verification',
                    proofImage,
                    submittedAt,
                    senderName,
                    senderBank,
                    verifiedAt: undefined,
                    rejectionReason: undefined,
                  },
                  timeline: [
                    ...candidate.timeline,
                    {
                      status: 'pending_payment',
                      at: submittedAt,
                      note: 'Bukti pembayaran diunggah, menunggu verifikasi admin.',
                    },
                  ],
                }
              : candidate,
          ),
        })
        return { ok: true }
      },

      verifyPayment: (orderId, approve, reason) => {
        const state = get()
        const admin = state.users.find((candidate) => candidate.id === state.currentUserId)
        if (!admin || admin.role !== 'admin') {
          return { ok: false, error: 'Hanya admin yang dapat memverifikasi pembayaran.' }
        }
        const order = state.orders.find((candidate) => candidate.id === orderId)
        if (!order) return { ok: false, error: 'Pesanan tidak ditemukan.' }
        if (order.payment.status !== 'awaiting_verification') {
          return { ok: false, error: 'Tidak ada bukti pembayaran yang menunggu verifikasi.' }
        }
        if (!approve && !reason?.trim()) {
          return { ok: false, error: 'Alasan penolakan wajib diisi.' }
        }
        const at = nowIso()
        set({
          orders: state.orders.map((candidate) => {
            if (candidate.id !== orderId) return candidate
            if (approve) {
              return {
                ...candidate,
                status: 'paid',
                updatedAt: at,
                payment: { ...candidate.payment, status: 'paid', verifiedAt: at, rejectionReason: undefined },
                timeline: [
                  ...candidate.timeline,
                  { status: 'paid', at, note: 'Pembayaran terverifikasi oleh admin.' },
                ],
              }
            }
            return {
              ...candidate,
              updatedAt: at,
              payment: {
                ...candidate.payment,
                status: 'rejected',
                rejectionReason: reason?.trim(),
                verifiedAt: undefined,
              },
              timeline: [
                ...candidate.timeline,
                {
                  status: 'pending_payment',
                  at,
                  note: `Pembayaran ditolak: ${reason?.trim()}`,
                },
              ],
            }
          }),
        })
        return { ok: true }
      },

      updateOrderStatus: (orderId, status, note) => {
        const state = get()
        const admin = state.users.find((candidate) => candidate.id === state.currentUserId)
        if (!admin || admin.role !== 'admin') {
          return { ok: false, error: 'Hanya admin yang dapat mengubah status pesanan.' }
        }
        const order = state.orders.find((candidate) => candidate.id === orderId)
        if (!order) return { ok: false, error: 'Pesanan tidak ditemukan.' }
        if (order.status === 'completed' || order.status === 'cancelled') {
          return { ok: false, error: 'Pesanan yang sudah final tidak dapat diubah lagi.' }
        }
        if (status === 'processing' && order.payment.status !== 'paid') {
          return { ok: false, error: 'Pembayaran harus terverifikasi sebelum diproses.' }
        }
        const at = nowIso()
        set({
          orders: state.orders.map((candidate) =>
            candidate.id === orderId
              ? {
                  ...candidate,
                  status,
                  updatedAt: at,
                  timeline: [...candidate.timeline, { status, at, note }],
                }
              : candidate,
          ),
        })
        return { ok: true }
      },

      addProduct: (draft) => {
        const state = get()
        const user = state.users.find((candidate) => candidate.id === state.currentUserId)
        if (!user || user.role !== 'seller' || !user.sellerId) {
          return { ok: false, error: 'Hanya penjual yang dapat menambahkan produk.' }
        }
        const seller = state.sellers.find((candidate) => candidate.id === user.sellerId)
        if (!seller || seller.status !== 'approved') {
          return { ok: false, error: 'Toko harus terverifikasi sebelum produk dipublikasikan.' }
        }
        const product: Product = {
          ...draft,
          id: uid('prd'),
          sellerId: seller.id,
          slug: uniqueSlug(draft.name, state.products.map((item) => item.slug)),
          createdAt: nowIso(),
          sold: 0,
        }
        set({ products: [product, ...state.products] })
        return { ok: true, productId: product.id }
      },

      updateProduct: (id, patch) => {
        const state = get()
        const user = state.users.find((candidate) => candidate.id === state.currentUserId)
        const product = state.products.find((candidate) => candidate.id === id)
        if (!product) return { ok: false, error: 'Produk tidak ditemukan.' }
        if (!user || user.role !== 'seller' || !user.sellerId || product.sellerId !== user.sellerId) {
          return { ok: false, error: 'Kamu hanya dapat mengubah produk milik tokomu.' }
        }
        set({
          products: state.products.map((candidate) =>
            candidate.id === id ? { ...candidate, ...patch } : candidate,
          ),
        })
        return { ok: true }
      },

      deleteProduct: (id) => {
        const state = get()
        const user = state.users.find((candidate) => candidate.id === state.currentUserId)
        const product = state.products.find((candidate) => candidate.id === id)
        if (!product) return { ok: false, error: 'Produk tidak ditemukan.' }
        if (!user || user.role !== 'seller' || !user.sellerId || product.sellerId !== user.sellerId) {
          return { ok: false, error: 'Kamu hanya dapat menghapus produk milik tokomu.' }
        }
        set({
          products: state.products.filter((candidate) => candidate.id !== id),
          cart: state.cart.filter((item) => item.productId !== id),
        })
        return { ok: true }
      },

      approveSeller: (sellerId) => {
        const admin = get().users.find((candidate) => candidate.id === get().currentUserId)
        if (!admin || admin.role !== 'admin') {
          return { ok: false, error: 'Hanya admin yang dapat menyetujui penjual.' }
        }
        const at = nowIso()
        set((state) => ({
          sellers: state.sellers.map((seller) =>
            seller.id === sellerId
              ? { ...seller, status: 'approved', verifiedAt: at, rejectionReason: undefined }
              : seller,
          ),
        }))
        return { ok: true }
      },

      rejectSeller: (sellerId, reason) => {
        const admin = get().users.find((candidate) => candidate.id === get().currentUserId)
        if (!admin || admin.role !== 'admin') {
          return { ok: false, error: 'Hanya admin yang dapat menolak penjual.' }
        }
        if (!reason.trim()) return { ok: false, error: 'Alasan penolakan wajib diisi.' }
        set((state) => ({
          sellers: state.sellers.map((seller) =>
            seller.id === sellerId
              ? { ...seller, status: 'rejected', rejectionReason: reason.trim() }
              : seller,
          ),
        }))
        return { ok: true }
      },

      toggleUserActive: (userId) => {
        const state = get()
        const admin = state.users.find((candidate) => candidate.id === state.currentUserId)
        if (!admin || admin.role !== 'admin') {
          return { ok: false, error: 'Hanya admin yang dapat mengelola akun.' }
        }
        if (userId === state.currentUserId) {
          return { ok: false, error: 'Kamu tidak dapat menonaktifkan akunmu sendiri.' }
        }
        set({
          users: state.users.map((user) =>
            user.id === userId ? { ...user, active: !user.active } : user,
          ),
        })
        return { ok: true }
      },

      addCategory: (input) => {
        const admin = get().users.find((candidate) => candidate.id === get().currentUserId)
        if (!admin || admin.role !== 'admin') {
          return { ok: false, error: 'Hanya admin yang dapat menambah kategori.' }
        }
        const category: ProductCategory = {
          ...input,
          id: uid('cat'),
          slug: uniqueSlug(input.name, get().categories.map((item) => item.slug)),
        }
        set((state) => ({ categories: [...state.categories, category] }))
        return { ok: true }
      },

      updateCategory: (id, patch) => {
        const admin = get().users.find((candidate) => candidate.id === get().currentUserId)
        if (!admin || admin.role !== 'admin') {
          return { ok: false, error: 'Hanya admin yang dapat mengubah kategori.' }
        }
        if (!get().categories.some((category) => category.id === id)) {
          return { ok: false, error: 'Kategori tidak ditemukan.' }
        }
        set((state) => ({
          categories: state.categories.map((category) =>
            category.id === id ? { ...category, ...patch } : category,
          ),
        }))
        return { ok: true }
      },

      deleteCategory: (id) => {
        const state = get()
        const admin = state.users.find((candidate) => candidate.id === state.currentUserId)
        if (!admin || admin.role !== 'admin') {
          return { ok: false, error: 'Hanya admin yang dapat menghapus kategori.' }
        }
        if (state.products.some((product) => product.categoryId === id)) {
          return {
            ok: false,
            error: 'Kategori masih dipakai oleh produk. Pindahkan produk terlebih dahulu.',
          }
        }
        set({ categories: state.categories.filter((category) => category.id !== id) })
        return { ok: true }
      },

      saveArticle: (input) => {
        const state = get()
        const admin = state.users.find((candidate) => candidate.id === state.currentUserId)
        if (!admin || admin.role !== 'admin') {
          return { ok: false, error: 'Hanya admin yang dapat mengelola artikel.' }
        }
        const existing = input.id ? state.articles.find((article) => article.id === input.id) : undefined
        if (existing) {
          set({
            articles: state.articles.map((article) =>
              article.id === existing.id ? { ...article, ...input } : article,
            ),
          })
          return { ok: true, articleId: existing.id }
        }
        const articleId = uid('art')
        const article: Article = {
          id: articleId,
          title: input.title,
          slug: uniqueSlug(input.title, state.articles.map((article) => article.slug)),
          category: input.category,
          excerpt: input.excerpt ?? '',
          content: input.content ?? [],
          image: input.image ?? '',
          author: input.author ?? 'Tim ReptiMart',
          publishedAt: input.publishedAt ?? nowIso(),
          published: input.published ?? false,
          readMinutes: input.readMinutes ?? 4,
        }
        set({ articles: [article, ...state.articles] })
        return { ok: true, articleId }
      },

      deleteArticle: (id) => {
        const admin = get().users.find((candidate) => candidate.id === get().currentUserId)
        if (!admin || admin.role !== 'admin') {
          return { ok: false, error: 'Hanya admin yang dapat menghapus artikel.' }
        }
        set((state) => ({ articles: state.articles.filter((article) => article.id !== id) }))
        return { ok: true }
      },

      toggleArticlePublished: (id) => {
        const admin = get().users.find((candidate) => candidate.id === get().currentUserId)
        if (!admin || admin.role !== 'admin') {
          return { ok: false, error: 'Hanya admin yang dapat mempublikasikan artikel.' }
        }
        set((state) => ({
          articles: state.articles.map((article) =>
            article.id === id ? { ...article, published: !article.published } : article,
          ),
        }))
        return { ok: true }
      },

      pushToast: (kind, title, message) =>
        set((state) => ({
          toasts: [...state.toasts, { id: uid('toast'), kind, title, message }],
        })),

      dismissToast: (id) =>
        set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
    }),
    {
      name: 'reptimart-demo-v1',
      version: 1,
      partialize: (state) => ({
        users: state.users,
        sellers: state.sellers,
        products: state.products,
        categories: state.categories,
        orders: state.orders,
        articles: state.articles,
        cart: state.cart,
        currentUserId: state.currentUserId,
      }),
    },
  ),
)
