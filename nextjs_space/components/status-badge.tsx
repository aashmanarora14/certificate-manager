'use client'

import { CertificateStatus } from '@/utils/date-helpers'

interface StatusBadgeProps {
  status: CertificateStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = {
    active: {
      label: 'Active',
      className: 'bg-green-100 text-green-800 border-green-200'
    },
    'expiring-soon': {
      label: 'Expiring Soon',
      className: 'bg-orange-100 text-orange-800 border-orange-200'
    },
    expired: {
      label: 'Expired',
      className: 'bg-red-100 text-red-800 border-red-200'
    }
  }

  const { label, className } = config?.[status] ?? config.active

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${className}`}>
      {label}
    </span>
  )
}
