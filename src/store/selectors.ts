import { useMemo } from 'react'
import { useAppStore } from './useAppStore'
import type { Product } from '../types'
import { publicProducts } from '../lib/analytics'

export function useCurrentUser() {
  return useAppStore((state) => state.users.find((user) => user.id === state.currentUserId) ?? null)
}

export function useCurrentSeller() {
  return useAppStore((state) => {
    const user = state.users.find((candidate) => candidate.id === state.currentUserId)
    if (!user?.sellerId) return null
    return state.sellers.find((seller) => seller.id === user.sellerId) ?? null
  })
}

export interface CartLine {
  product: Product
  quantity: number
  subtotal: number
}

export function useCartLines() {
  const cart = useAppStore((state) => state.cart)
  const products = useAppStore((state) => state.products)
  const sellers = useAppStore((state) => state.sellers)

  return useMemo(() => {
    const lines: CartLine[] = []
    cart.forEach((item) => {
      const product = products.find((candidate) => candidate.id === item.productId)
      if (!product) return
      const seller = sellers.find((candidate) => candidate.id === product.sellerId)
      if (!seller || seller.status !== 'approved') return
      lines.push({
        product,
        quantity: item.quantity,
        subtotal: product.price * item.quantity,
      })
    })
    return lines
  }, [cart, products, sellers])
}

export function usePublicCatalog() {
  const products = useAppStore((state) => state.products)
  const sellers = useAppStore((state) => state.sellers)
  const users = useAppStore((state) => state.users)
  return useMemo(() => publicProducts(products, sellers, users), [products, sellers, users])
}
