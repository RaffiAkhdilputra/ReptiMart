import type { ReactNode } from 'react'
import type { OrderStatus, PaymentStatus, ProductStatus, SellerStatus } from '../../types'
import {
  orderStatusLabels,
  orderStatusTone,
  paymentStatusLabels,
  paymentStatusTone,
  productStatusLabels,
  productStatusTone,
  sellerStatusLabels,
  sellerStatusTone,
} from '../../lib/constants'
import { cn } from '../../lib/format'

export function StatusBadge({ children, className }: { children: ReactNode; className: string }) {
  return (
    <span
      className={cn(
        'inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-none',
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {children}
    </span>
  )
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <StatusBadge className={orderStatusTone[status]}>{orderStatusLabels[status]}</StatusBadge>
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <StatusBadge className={paymentStatusTone[status]}>{paymentStatusLabels[status]}</StatusBadge>
  )
}

export function SellerStatusBadge({ status }: { status: SellerStatus }) {
  return <StatusBadge className={sellerStatusTone[status]}>{sellerStatusLabels[status]}</StatusBadge>
}

export function ProductStatusBadge({ status }: { status: ProductStatus }) {
  return <StatusBadge className={productStatusTone[status]}>{productStatusLabels[status]}</StatusBadge>
}
