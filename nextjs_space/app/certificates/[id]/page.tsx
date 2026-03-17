import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Edit, Calendar, User, Hash, Building2, Shield, Mail } from 'lucide-react'
import { StatusBadge } from '@/components/status-badge'
import { CertificateDetailClient } from '@/components/certificate-detail-client'
import { getCertificateStatus, getDaysUntilExpiry, formatDate, getDaysText } from '@/utils/date-helpers'

export default async function CertificateDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    redirect('/login')
  }

  const isAdmin = session.user.role === 'admin'

  const certificate = await prisma.certificate.findFirst({
    where: {
      id: params?.id ?? '',
    },
    include: {
      recipients: true,
    },
  })

  if (!certificate) {
    notFound()
  }

  const status = getCertificateStatus(certificate?.expiryDate ?? new Date())
  const daysUntilExpiry = getDaysUntilExpiry(certificate?.expiryDate ?? new Date())

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-6">
        <Link
          href="/certificates"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Certificates
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-6 border-b border-gray-200">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-3">
                {certificate?.certificateName ?? 'Unknown'}
              </h1>
              <div className="flex items-center gap-4">
                <StatusBadge status={status} />
                <span
                  className={`text-sm font-medium ${
                    daysUntilExpiry < 0
                      ? 'text-red-600'
                      : daysUntilExpiry <= 30
                      ? 'text-orange-600'
                      : 'text-green-600'
                  }`}
                >
                  {getDaysText(daysUntilExpiry)}
                </span>
              </div>
            </div>
            {isAdmin && (
              <Link
                href={`/certificates/${certificate?.id ?? ''}/edit`}
                className="flex items-center gap-2 bg-gradient-to-r from-[#FF6B35] to-orange-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-orange-600 hover:to-[#FF6B35] transition-all duration-300"
              >
                <Edit className="w-5 h-5" />
                Edit
              </Link>
            )}
          </div>
        </div>

        <div className="px-6 py-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                  <Building2 className="w-4 h-4" />
                  <span>Client/Company</span>
                </div>
                <div className="text-lg font-semibold text-gray-900">
                  {certificate?.clientName ?? 'Unknown'}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                  <Hash className="w-4 h-4" />
                  <span>Certificate Number</span>
                </div>
                <div className="text-lg font-semibold text-gray-900">
                  {certificate?.certificateNumber ?? 'N/A'}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                  <Shield className="w-4 h-4" />
                  <span>Issuing Authority</span>
                </div>
                <div className="text-lg font-semibold text-gray-900">
                  {certificate?.issuingAuthority ?? 'Unknown'}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                  <Calendar className="w-4 h-4" />
                  <span>Issue Date</span>
                </div>
                <div className="text-lg font-semibold text-gray-900">
                  {formatDate(certificate?.issueDate ?? new Date())}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                  <Calendar className="w-4 h-4" />
                  <span>Expiry Date</span>
                </div>
                <div className="text-lg font-semibold text-gray-900">
                  {formatDate(certificate?.expiryDate ?? new Date())}
                </div>
              </div>
            </div>
          </div>

          {certificate?.recipients && certificate.recipients.length > 0 && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                <Mail className="w-4 h-4" />
                <span>Recipient Email Addresses</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {certificate.recipients.map((recipient) => (
                  <div
                    key={recipient?.id ?? ''}
                    className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium"
                  >
                    {recipient?.email ?? 'Unknown'}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <CertificateDetailClient
        certificateId={certificate.id}
        isAdmin={isAdmin}
        currentExpiryDate={certificate.expiryDate.toISOString()}
      />
    </div>
  )
}
