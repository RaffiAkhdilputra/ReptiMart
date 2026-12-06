import type { OrderStatus, PaymentMethod, PaymentStatus, ProductStatus, Role, SellerStatus } from '../types'

export const roleLabels: Record<Role, string> = {
  customer: 'Pembeli',
  seller: 'Penjual',
  admin: 'Admin',
}

export const sellerStatusLabels: Record<SellerStatus, string> = {
  pending: 'Menunggu verifikasi',
  approved: 'Terverifikasi',
  rejected: 'Ditolak',
}

export const productStatusLabels: Record<ProductStatus, string> = {
  active: 'Aktif',
  draft: 'Draf',
  archived: 'Diarsipkan',
}

export const orderStatusLabels: Record<OrderStatus, string> = {
  pending_payment: 'Menunggu pembayaran',
  paid: 'Dibayar',
  processing: 'Diproses',
  shipped: 'Dikirim',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
}

export const paymentStatusLabels: Record<PaymentStatus, string> = {
  unpaid: 'Belum dibayar',
  awaiting_verification: 'Menunggu verifikasi',
  paid: 'Terverifikasi',
  rejected: 'Ditolak',
}

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  bank_transfer: 'Transfer bank',
  qris: 'QRIS',
}

export const orderStatusTone: Record<OrderStatus, string> = {
  pending_payment: 'bg-amber-50 text-amber-800 border-amber-200',
  paid: 'bg-sage-pale text-forest border-sage/40',
  processing: 'bg-sky-50 text-sky-800 border-sky-200',
  shipped: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
}

export const paymentStatusTone: Record<PaymentStatus, string> = {
  unpaid: 'bg-stone-100 text-stone-600 border-stone-200',
  awaiting_verification: 'bg-amber-50 text-amber-800 border-amber-200',
  paid: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
}

export const sellerStatusTone: Record<SellerStatus, string> = {
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  approved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
}

export const productStatusTone: Record<ProductStatus, string> = {
  active: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  draft: 'bg-stone-100 text-stone-600 border-stone-200',
  archived: 'bg-red-50 text-red-700 border-red-200',
}

export const articleCategoryLabels: Record<string, string> = {
  Feeding: 'Pakan',
  Habitat: 'Habitat',
  Health: 'Kesehatan',
  Handling: 'Handling',
}

export const orderProgress: OrderStatus[] = ['pending_payment', 'paid', 'processing', 'shipped', 'completed']

export const demoBank = {
  bank: 'BCA',
  account: '8830 1229 4501',
  holder: 'PT ReptiMart Nusantara',
}

export const demoAccounts = [
  { role: 'Admin', email: 'admin@reptimart.id', password: 'admin123', name: 'Naya Prameswari' },
  { role: 'Penjual', email: 'sari@reptimart.id', password: 'demo123', name: 'Sari Lestari' },
  { role: 'Pembeli', email: 'budi@reptimart.id', password: 'demo123', name: 'Budi Santoso' },
]

export const popularSearches = ['Leopard gecko', 'Dubia roach', 'Terrarium kaca', 'Heating mat']

export function dashboardPath(role: Role) {
  if (role === 'admin') return '/admin'
  if (role === 'seller') return '/seller'
  return '/orders'
}
