import type { ReactNode } from 'react'
import { Breadcrumbs } from '../common/SectionHeading'

interface PageHeaderProps {
  title: string
  description?: string
  action?: ReactNode
  breadcrumb?: { label: string; to?: string }[]
}

export function PageHeader({ title, description, action, breadcrumb }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        {breadcrumb && <Breadcrumbs items={breadcrumb} className="mb-3" />}
        <h1 className="dashboard-heading">{title}</h1>
        {description && (
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">{description}</p>
        )}
      </div>
      {action && <div className="flex shrink-0 flex-wrap gap-2">{action}</div>}
    </div>
  )
}
