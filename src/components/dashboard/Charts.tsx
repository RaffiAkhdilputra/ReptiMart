import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCompact, formatIDR } from '../../lib/format'

const axisStyle = { fontSize: 11, fill: '#6C756E' }
const gridColor = '#EBEDE5'
const tones = ['#244B35', '#4F7A5B', '#8FAF87', '#CBB894', '#E8DCC5']

export function RevenueChart({ data }: { data: { label: string; revenue: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={250}>
      <AreaChart data={data} margin={{ top: 10, right: 4, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4F7A5B" stopOpacity={0.3} />
            <stop offset="100%" stopColor="#4F7A5B" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke={gridColor} strokeDasharray="3 4" />
        <XAxis dataKey="label" axisLine={false} tickLine={false} tick={axisStyle} dy={8} />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={axisStyle}
          tickFormatter={(value: number) => formatCompact(value)}
        />
        <Tooltip
          formatter={(value: number) => [formatIDR(value), 'Pendapatan']}
          contentStyle={{
            borderRadius: 12,
            border: '1px solid #E3E6DC',
            fontSize: 12,
            boxShadow: '0 10px 30px -15px rgba(36,75,53,.3)',
          }}
        />
        <Area
          type="monotone"
          dataKey="revenue"
          stroke="#244B35"
          strokeWidth={2.5}
          fill="url(#revenueFill)"
          activeDot={{ r: 4, strokeWidth: 3, stroke: '#fff', fill: '#244B35' }}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function OrdersChart({ data }: { data: { label: string; orders: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={250}>
      <BarChart data={data} margin={{ top: 10, right: 4, left: -24, bottom: 0 }} barCategoryGap="32%">
        <CartesianGrid vertical={false} stroke={gridColor} strokeDasharray="3 4" />
        <XAxis dataKey="label" axisLine={false} tickLine={false} tick={axisStyle} dy={8} />
        <YAxis axisLine={false} tickLine={false} tick={axisStyle} allowDecimals={false} />
        <Tooltip
          formatter={(value: number) => [value, 'Pesanan']}
          contentStyle={{
            borderRadius: 12,
            border: '1px solid #E3E6DC',
            fontSize: 12,
            boxShadow: '0 10px 30px -15px rgba(36,75,53,.3)',
          }}
          cursor={{ fill: 'rgba(143,175,135,.08)' }}
        />
        <Bar dataKey="orders" fill="#8FAF87" radius={[6, 6, 0, 0]} maxBarSize={38} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function CategoryShareChart({ data }: { data: { name: string; value: number }[] }) {
  if (data.length === 0) {
    return (
      <div className="flex h-[250px] items-center justify-center text-sm text-muted">
        Belum ada penjualan.
      </div>
    )
  }
  return (
    <ResponsiveContainer width="100%" height={250}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={55}
          outerRadius={82}
          paddingAngle={3}
          strokeWidth={0}
        >
          {data.map((entry, index) => (
            <Cell key={entry.name} fill={tones[index % tones.length]} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value: number) => [formatIDR(value), 'Pendapatan']}
          contentStyle={{
            borderRadius: 12,
            border: '1px solid #E3E6DC',
            fontSize: 12,
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}

export function ChartLegend({ data }: { data: { name: string; value: number }[] }) {
  return (
    <ul className="mt-1 space-y-2">
      {data.map((entry, index) => (
        <li key={entry.name} className="flex items-center justify-between gap-3 text-xs">
          <span className="flex min-w-0 items-center gap-2 text-muted">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: tones[index % tones.length] }}
            />
            <span className="truncate">{entry.name}</span>
          </span>
          <span className="shrink-0 font-semibold text-ink">{formatCompact(entry.value)}</span>
        </li>
      ))}
    </ul>
  )
}
