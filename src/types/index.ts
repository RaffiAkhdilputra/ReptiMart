export type Role = 'customer' | 'seller' | 'admin'

export interface User {
  id: string
  name: string
  email: string
  password: string
  role: Role
  phone: string
  city?: string
  address?: string
  active: boolean
  createdAt: string
  sellerId?: string
}

export type SellerStatus = 'pending' | 'approved' | 'rejected'

export interface Seller {
  id: string
  userId: string
  ownerName: string
  storeName: string
  email: string
  phone: string
  city: string
  description: string
  logo?: string
  status: SellerStatus
  rejectionReason?: string
  appliedAt: string
  verifiedAt?: string
  bankName?: string
  bankAccount?: string
}

export interface ProductCategory {
  id: string
  name: string
  slug: string
  description: string
  image: string
}

export type ProductStatus = 'active' | 'draft' | 'archived'

export type Gender = 'Jantan' | 'Betina' | 'Belum diketahui'

export interface ReptileDetails {
  species: string
  morph: string
  gender: Gender
  age: string
  size: string
  color: string
  condition: string
  temperament?: string
}

export interface ProductSpec {
  label: string
  value: string
}

export interface Product {
  id: string
  sellerId: string
  categoryId: string
  name: string
  slug: string
  price: number
  stock: number
  description: string
  images: string[]
  status: ProductStatus
  createdAt: string
  sold: number
  reptile?: ReptileDetails
  specs?: ProductSpec[]
}

export interface CartItem {
  productId: string
  quantity: number
}

export interface ShippingInfo {
  recipient: string
  phone: string
  address: string
  city: string
  postalCode: string
  notes?: string
}

export type PaymentMethod = 'bank_transfer' | 'qris'
export type PaymentStatus = 'unpaid' | 'awaiting_verification' | 'paid' | 'rejected'

export interface Payment {
  method: PaymentMethod
  amount: number
  status: PaymentStatus
  proofImage?: string
  submittedAt?: string
  verifiedAt?: string
  rejectionReason?: string
  senderName?: string
  senderBank?: string
}

export type OrderStatus =
  | 'pending_payment'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'completed'
  | 'cancelled'

export interface TimelineEvent {
  status: OrderStatus
  at: string
  note?: string
}

export interface OrderItem {
  productId: string
  sellerId: string
  name: string
  image: string
  price: number
  quantity: number
}

export interface Order {
  id: string
  customerId: string
  customerName: string
  items: OrderItem[]
  shipping: ShippingInfo
  subtotal: number
  shippingCost: number
  total: number
  payment: Payment
  status: OrderStatus
  createdAt: string
  updatedAt: string
  timeline: TimelineEvent[]
}

export type ArticleCategory = 'Feeding' | 'Habitat' | 'Health' | 'Handling'

export interface Article {
  id: string
  title: string
  slug: string
  category: ArticleCategory
  excerpt: string
  content: string[]
  image: string
  author: string
  publishedAt: string
  published: boolean
  readMinutes: number
}

export type ToastKind = 'success' | 'error' | 'info'

export interface Toast {
  id: string
  kind: ToastKind
  title: string
  message?: string
}

export interface SellerProfileInput {
  ownerName: string
  storeName: string
  email: string
  phone: string
  city: string
  description: string
  password: string
  logo?: string
}

export type ProductDraft = Omit<Product, 'id' | 'slug' | 'createdAt' | 'sold'>
