import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { DashboardStats } from '@/components/dashboard-stats'
import { getCertificateStatus } from '@/utils/date-helpers'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { RecentCertificates } from './_components/recent-certificates'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    return null
  }

  const isAdmin = session.user.role === 'admin'

  const certificates = await prisma.certificate.findMany({
    include: {
      recipients: true,
    },
    orderBy: {
      expiryDate: 'asc',
    },
  })

  let active = 0
  let expiringSoon = 0
  let expired = 0

  certificates.forEach((cert) => {
    const status = getCertificateStatus(cert.expiryDate)
    if (status === 'active') active++
    else if (status === 'expiring-soon') expiringSoon++
    else if (status === 'expired') expired++
  })

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {session?.user?.name ?? 'User'}
          </h1>
          <p className="text-gray-600">
            Monitor and manage your compliance certificates
          </p>
        </div>
        {isAdmin && (
          <Link
            href="/certificates/add"
            className="flex items-center gap-2 bg-gradient-to-r from-[#FF6B35] to-orange-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-orange-600 hover:to-[#FF6B35] transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            <Plus className="w-5 h-5" />
            Add Certificate
          </Link>
        )}
      </div>

      <DashboardStats
        total={certificates.length}
        active={active}
        expiringSoon={expiringSoon}
        expired={expired}
      />

      <div className="mt-8">
        <RecentCertificates certificates={certificates} />
      </div>
    </div>
  )
}
