'use client'

import Link from 'next/link'
import { Certificate, NotificationRecipient } from '@prisma/client'
import { StatusBadge } from '@/components/status-badge'
import { getCertificateStatus, getDaysUntilExpiry, formatDate, getDaysText } from '@/utils/date-helpers'
import { FileText, ArrowRight, Calendar } from 'lucide-react'
import { motion } from 'framer-motion'

interface CertificateWithRecipients extends Certificate {
  recipients: NotificationRecipient[]
}

interface RecentCertificatesProps {
  certificates: CertificateWithRecipients[]
}

export function RecentCertificates({ certificates }: RecentCertificatesProps) {
  const recentCerts = certificates?.slice?.(0, 5) ?? []

  if (recentCerts.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
        <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-700 mb-2">
          No certificates yet
        </h3>
        <p className="text-gray-500 mb-6">
          Get started by adding your first certificate
        </p>
        <Link
          href="/certificates/add"
          className="inline-flex items-center gap-2 bg-gradient-to-r from-[#FF6B35] to-orange-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-orange-600 hover:to-[#FF6B35] transition-all duration-300"
        >
          <FileText className="w-5 h-5" />
          Add Your First Certificate
        </Link>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Recent Certificates</h2>
        <Link
          href="/certificates"
          className="text-[#FF6B35] hover:text-orange-600 font-medium text-sm flex items-center gap-1"
        >
          View All
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
      <div className="divide-y divide-gray-200">
        {recentCerts.map((cert, index) => {
          const status = getCertificateStatus(cert?.expiryDate ?? new Date())
          const daysUntilExpiry = getDaysUntilExpiry(cert?.expiryDate ?? new Date())

          return (
            <motion.div
              key={cert?.id ?? index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <Link
                href={`/certificates/${cert?.id ?? ''}`}
                className="block px-6 py-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900 truncate">
                        {cert?.certificateName ?? 'Unknown'}
                      </h3>
                      <StatusBadge status={status} />
                    </div>
                    <p className="text-sm text-gray-600 mb-1">
                      Client: <span className="font-medium">{cert?.clientName ?? 'Unknown'}</span>
                    </p>
                    <p className="text-sm text-gray-600">
                      Certificate #: <span className="font-medium">{cert?.certificateNumber ?? 'N/A'}</span>
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="flex items-center gap-2 text-gray-500 text-sm mb-2">
                      <Calendar className="w-4 h-4" />
                      <span>{formatDate(cert?.expiryDate ?? new Date())}</span>
                    </div>
                    <p className={`text-sm font-medium ${
                      daysUntilExpiry < 0
                        ? 'text-red-600'
                        : daysUntilExpiry <= 30
                        ? 'text-orange-600'
                        : 'text-green-600'
                    }`}>
                      {getDaysText(daysUntilExpiry)}
                    </p>
                  </div>
                </div>
              </Link>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
