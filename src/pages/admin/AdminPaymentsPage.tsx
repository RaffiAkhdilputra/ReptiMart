import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Clock3, ReceiptText, Search, Wallet, XCircle } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { PageHeader } from '../../components/dashboard/PageHeader'
import { StatCard } from '../../components/dashboard/StatCard'
import { DataTable } from '../../components/dashboard/DataTable'
import type { Column } from '../../components/dashboard/DataTable'
import { EmptyState } from '../../components/common/EmptyState'
import { PaymentStatusBadge } from '../../components/common/StatusBadge'
import { PaymentReviewModal } from '../../components/admin/PaymentReviewModal'
import type { Order, PaymentStatus } from '../../types'
import { formatDateTime, formatIDR } from '../../lib/format'
import { paymentMethodLabels, paymentStatusLabels } from '../../lib/constants'

const tabs: { value: 'all' | PaymentStatus; label: string }[] = [
  { value: 'awaiting_verification', label: 'Menunggu verifikasi' },
  { value: 'rejected', label: 'Ditolak' },
  { value: 'paid', label: 'Terverifikasi' },
  { value: 'unpaid', label: 'Belum dibayar' },
  { value: 'all', label: 'Semua' },
]

export function AdminPaymentsPage() {
  const orders = useAppStore((state) => state.orders)
  const [tab, setTab] = useState<'all' | PaymentStatus>('awaiting_verification')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Order | null>(null)

  const counts = {
    awaiting_verification: orders.filter((order) => order.payment.status === 'awaiting_verification').length,
    rejected: orders.filter((order) => order.payment.status === 'rejected').length,
    paid: orders.filter((order) => order.payment.status === 'paid').length,
    unpaid: orders.filter((order) => order.payment.status === 'unpaid').length,
    all: orders.length,
  }

  const filtered = orders
    .filter((order) => {
      const matchesTab = tab === 'all' || order.payment.status === tab
      const haystack = `${order.id} ${order.customerName} ${order.payment.senderName ?? ''} ${order.payment.senderBank ?? ''}`.toLowerCase()
      return matchesTab && (!query.trim() || haystack.includes(query.toLowerCase()))
    })
    .sort((a, b) => {
      const priority: Record<PaymentStatus, number> = {
        awaiting_verification: 0,
        rejected: 1,
        unpaid: 2,
        paid: 3,
      }
      return priority[a.payment.status] - priority[b.payment.status] || b.createdAt.localeCompare(a.createdAt)
    })

  const awaitingAmount = orders
    .filter((order) => order.payment.status === 'awaiting_verification')
    .reduce((sum, order) => sum + order.total, 0)
  const paidAmount = orders
    .filter((order) => order.payment.status === 'paid' && order.status !== 'cancelled')
    .reduce((sum, order) => sum + order.total, 0)

  const columns: Column<Order>[] = [
    {
      key: 'proof',
      header: 'Bukti',
      render: (order) =>
        order.payment.proofImage ? (
          <img
            src={order.payment.proofImage}
            alt={`Bukti ${order.id}`}
            className="h-11 w-14 rounded-lg border border-line object-cover"
          />
        ) : (
          <span className="flex h-11 w-14 items-center justify-center rounded-lg bg-cream text-[9px] text-muted">
            Belum ada
          </span>
        ),
    },
    {
      key: 'order',
      header: 'Pesanan',
      render: (order) => (
        <div className="min-w-[150px]">
          <Link to={`/admin/orders/${order.id}`} className="text-[11.5px] font-semibold text-ink hover:text-forest">
            {order.id}
          </Link>
          <p className="mt-0.5 text-[10px] text-muted">{order.customerName}</p>
        </div>
      ),
    },
    {
      key: 'sender',
      header: 'Pengirim',
      render: (order) => (
        <div className="min-w-[120px]">
          <p className="text-[10.5px] text-ink">{order.payment.senderName ?? '-'}</p>
          <p className="text-[9.5px] text-muted">{order.payment.senderBank ?? '-'}</p>
        </div>
      ),
    },
    {
      key: 'method',
      header: 'Metode',
      render: (order) => <span className="text-[10.5px] text-muted">{paymentMethodLabels[order.payment.method]}</span>,
    },
    {
      key: 'amount',
      header: 'Nominal',
      render: (order) => <span className="text-[11.5px] font-semibold text-forest">{formatIDR(order.total)}</span>,
    },
    {
      key: 'submitted',
      header: 'Diunggah',
      render: (order) => (
        <span className="text-[10px] text-muted">
          {order.payment.submittedAt ? formatDateTime(order.payment.submittedAt) : '-'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (order) => <PaymentStatusBadge status={order.payment.status} />,
    },
    {
      key: 'action',
      header: 'Aksi',
      render: (order) =>
        order.payment.status === 'awaiting_verification' ? (
          <button type="button" onClick={() => setSelected(order)} className="btn-primary btn-sm">
            Tinjau
          </button>
        ) : (
          <Link to={`/admin/orders/${order.id}`} className="text-[10.5px] font-semibold text-forest">
            Detail
          </Link>
        ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Verifikasi pembayaran"
        description="Cocokkan bukti transfer dengan total pesanan sebelum mengubah status menjadi dibayar."
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Menunggu"
          value={counts.awaiting_verification}
          icon={Clock3}
          accent="sand"
          hint={formatIDR(awaitingAmount)}
        />
        <StatCard label="Terverifikasi" value={counts.paid} icon={CheckCircle2} hint={formatIDR(paidAmount)} />
        <StatCard label="Ditolak" value={counts.rejected} icon={XCircle} accent="sage" hint="Perlu bukti baru" />
        <StatCard label="Belum dibayar" value={counts.unpaid} icon={Wallet} hint="Pesanan baru" />
      </div>

      <div className="mt-5 flex flex-col gap-3 rounded-[18px] border border-line bg-white p-3.5 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setTab(item.value)}
              className={
                tab === item.value
                  ? 'rounded-full bg-forest px-3 py-1.5 text-[10.5px] font-semibold text-cream'
                  : 'rounded-full px-3 py-1.5 text-[10.5px] font-medium text-muted transition hover:bg-sage-pale hover:text-forest'
              }
            >
              {item.value === 'all' ? item.label : paymentStatusLabels[item.value]}{' '}
              <span className="ml-0.5 opacity-60">{counts[item.value]}</span>
            </button>
          ))}
        </div>
        <div className="relative sm:w-[260px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari pesanan atau pengirim"
            className="input h-9 rounded-full pl-9 text-xs"
            aria-label="Cari pembayaran"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={<ReceiptText className="h-6 w-6" />}
            title={counts[tab] === 0 ? 'Tidak ada pembayaran di tab ini' : 'Pembayaran tidak ditemukan'}
            message={
              counts[tab] === 0
                ? tab === 'awaiting_verification'
                  ? 'Semua bukti pembayaran sudah ditinjau. Antrian baru akan muncul saat pembeli mengunggah bukti.'
                  : 'Belum ada pembayaran dengan status ini.'
                : 'Ubah kata kunci atau pilih tab status pembayaran lain.'
            }
          />
        </div>
      ) : (
        <>
          <div className="mt-4 hidden rounded-[18px] border border-line bg-white shadow-soft lg:block">
            <DataTable columns={columns} rows={filtered} />
          </div>

          <div className="mt-4 space-y-3 lg:hidden">
            {filtered.map((order) => (
              <article key={order.id} className="rounded-2xl border border-line bg-white p-3.5 shadow-soft">
                <div className="flex items-start gap-3">
                  {order.payment.proofImage ? (
                    <img
                      src={order.payment.proofImage}
                      alt={`Bukti ${order.id}`}
                      className="h-16 w-16 shrink-0 rounded-xl border border-line object-cover"
                    />
                  ) : (
                    <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-cream text-[9px] text-muted">
                      Tanpa bukti
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-[11.5px] font-semibold text-ink">{order.id}</p>
                        <p className="truncate text-[10px] text-muted">{order.customerName}</p>
                      </div>
                      <PaymentStatusBadge status={order.payment.status} />
                    </div>
                    <p className="mt-1 text-[11.5px] font-semibold text-forest">{formatIDR(order.total)}</p>
                    <p className="mt-0.5 text-[9.5px] text-muted">
                      {paymentMethodLabels[order.payment.method]} · {order.payment.senderName ?? 'Pengirim belum diisi'}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5">
                  <span className="text-[9.5px] text-muted">
                    {order.payment.submittedAt ? formatDateTime(order.payment.submittedAt) : 'Belum diunggah'}
                  </span>
                  {order.payment.status === 'awaiting_verification' ? (
                    <button type="button" onClick={() => setSelected(order)} className="btn-primary btn-sm">
                      Tinjau bukti
                    </button>
                  ) : (
                    <Link to={`/admin/orders/${order.id}`} className="text-[10.5px] font-semibold text-forest">
                      Lihat pesanan
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      <PaymentReviewModal order={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
