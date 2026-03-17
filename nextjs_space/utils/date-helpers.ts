export function getDaysUntilExpiry(expiryDate: Date): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const expiry = new Date(expiryDate)
  expiry.setHours(0, 0, 0, 0)
  const diffTime = expiry.getTime() - today.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays
}

export type CertificateStatus = 'active' | 'expiring-soon' | 'expired'

export function getCertificateStatus(expiryDate: Date): CertificateStatus {
  const daysUntilExpiry = getDaysUntilExpiry(expiryDate)
  
  if (daysUntilExpiry < 0) {
    return 'expired'
  } else if (daysUntilExpiry <= 30) {
    return 'expiring-soon'
  } else {
    return 'active'
  }
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d?.toLocaleDateString?.('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }) ?? ''
}

export function getDaysText(days: number): string {
  if (days < 0) {
    const absDays = Math.abs(days)
    return `${absDays} day${absDays !== 1 ? 's' : ''} overdue`
  } else {
    return `${days} day${days !== 1 ? 's' : ''} remaining`
  }
}
