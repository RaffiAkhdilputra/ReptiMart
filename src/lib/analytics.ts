import type { Order, Product, Seller, User } from '../types'
import { lastMonths, monthKey } from './format'

export function isSellerPublic(seller: Seller | undefined, users: User[]) {
  if (!seller || seller.status !== 'approved') return false
  const user = users.find((candidate) => candidate.id === seller.userId)
  return Boolean(user?.active)
}

export function publicProducts(products: Product[], sellers: Seller[], users: User[]) {
  return products.filter((product) => {
    if (product.status !== 'active') return false
    return isSellerPublic(
      sellers.find((seller) => seller.id === product.sellerId),
      users,
    )
  })
}

export function sellerSubtotal(order: Order, sellerId: string) {
  return order.items
    .filter((item) => item.sellerId === sellerId)
    .reduce((sum, item) => sum + item.price * item.quantity, 0)
}

export function ordersForSeller(orders: Order[], sellerId: string) {
  return orders.filter((order) => order.items.some((item) => item.sellerId === sellerId))
}

export function revenueSeries(orders: Order[], sellerId?: string, count = 6) {
  const keys = lastMonths(count)
  const map = new Map(keys.map((key) => [key, 0]))
  orders.forEach((order) => {
    if (order.payment.status !== 'paid') return
    if (!sellerId && order.status === 'cancelled') return
    const key = monthKey(order.createdAt)
    if (!map.has(key)) return
    const value = sellerId ? sellerSubtotal(order, sellerId) : order.total
    map.set(key, (map.get(key) ?? 0) + value)
  })
  return keys.map((key) => ({ key, label: monthLabelSafe(key), revenue: map.get(key) ?? 0 }))
}

export function ordersSeries(orders: Order[], sellerId?: string, count = 6) {
  const keys = lastMonths(count)
  const map = new Map(keys.map((key) => [key, 0]))
  orders.forEach((order) => {
    if (sellerId && !order.items.some((item) => item.sellerId === sellerId)) return
    const key = monthKey(order.createdAt)
    if (!map.has(key)) return
    map.set(key, (map.get(key) ?? 0) + 1)
  })
  return keys.map((key) => ({ key, label: monthLabelSafe(key), orders: map.get(key) ?? 0 }))
}

function monthLabelSafe(key: string) {
  const [year, month] = key.split('-').map(Number)
  return new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(new Date(year, month - 1, 1))
}

export function topProductsFromOrders(orders: Order[], sellerId?: string, limit = 5) {
  const map = new Map<string, { name: string; image: string; quantity: number; revenue: number }>()
  orders.forEach((order) => {
    if (order.payment.status !== 'paid') return
    order.items.forEach((item) => {
      if (sellerId && item.sellerId !== sellerId) return
      const existing = map.get(item.productId) ?? {
        name: item.name,
        image: item.image,
        quantity: 0,
        revenue: 0,
      }
      existing.quantity += item.quantity
      existing.revenue += item.price * item.quantity
      map.set(item.productId, existing)
    })
  })
  return [...map.entries()]
    .map(([id, value]) => ({ id, ...value }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, limit)
}

export function categoryRevenue(orders: Order[], products: Product[], categories: { id: string; name: string }[]) {
  const productMap = new Map(products.map((product) => [product.id, product]))
  const totals = new Map<string, number>()
  orders.forEach((order) => {
    if (order.payment.status !== 'paid') return
    order.items.forEach((item) => {
      const product = productMap.get(item.productId)
      if (!product) return
      totals.set(product.categoryId, (totals.get(product.categoryId) ?? 0) + item.price * item.quantity)
    })
  })
  return categories
    .map((category) => ({
      name: category.name,
      value: totals.get(category.id) ?? 0,
    }))
    .filter((entry) => entry.value > 0)
}
