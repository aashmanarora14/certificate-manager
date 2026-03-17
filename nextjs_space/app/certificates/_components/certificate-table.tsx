'use client'

import { useState } from 'react'
import { Certificate, NotificationRecipient } from '@prisma/client'
import { StatusBadge } from '@/components/status-badge'
import { getCertificateStatus, getDaysUntilExpiry, formatDate, getDaysText, CertificateStatus } from '@/utils/date-helpers'
import Link from 'next/link'
import { Eye, Edit, Trash2, Filter, FileText, Search, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'

interface CertificateWithRecipients extends Certificate {
  recipients: NotificationRecipient[]
}

interface CertificateTableProps {
  certificates: CertificateWithRecipients[]
  loading?: boolean
  search: string
  onSearchChange: (value: string) => void
  statusFilter: string
  onStatusFilterChange: (value: string) => void
  onRefresh: () => void
  isAdmin: boolean
}

export function CertificateTable({
  certificates,
  loading,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onRefresh,
  isAdmin,
}: CertificateTableProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this certificate?')) {
      return
    }

    setDeletingId(id)

    try {
      const response = await fetch(`/api/certificates/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const data = await response.json()
        toast.error(data?.error ?? 'Failed to delete certificate')
        return
      }

      toast.success('Certificate deleted successfully')
      onRefresh()
    } catch (error: any) {
      toast.error('An error occurred. Please try again.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Search and Filter Bar */}
      <div className="px-6 py-4 border-b border-gray-200 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by certificate name, client, number, or authority..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent text-gray-900 placeholder-gray-500"
          />
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-3">
          <Filter className="w-5 h-5 text-gray-500" />
          <span className="text-sm font-medium text-gray-700">Filter by status:</span>
          <div className="flex gap-2">
            {[
              { key: 'all', label: 'All' },
              { key: 'active', label: 'Active', activeClass: 'bg-green-500 text-white' },
              { key: 'expiring-soon', label: 'Expiring Soon', activeClass: 'bg-orange-500 text-white' },
              { key: 'expired', label: 'Expired', activeClass: 'bg-red-500 text-white' },
            ].map((btn) => (
              <button
                key={btn.key}
                onClick={() => onStatusFilterChange(btn.key)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  statusFilter === btn.key
                    ? btn.activeClass || 'bg-[#FF6B35] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="px-6 py-12 text-center">
          <Loader2 className="w-8 h-8 text-[#FF6B35] animate-spin mx-auto mb-3" />
          <p className="text-gray-500">Loading certificates...</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && certificates.length === 0 && (
        <div className="px-6 py-12 text-center">
          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            {search || statusFilter !== 'all' ? 'No certificates match your filters' : 'No certificates yet'}
          </h3>
          <p className="text-gray-500 mb-6">
            {search || statusFilter !== 'all'
              ? 'Try adjusting your search or filter criteria'
              : 'Get started by adding your first certificate'
            }
          </p>
          {!search && statusFilter === 'all' && isAdmin && (
            <Link
              href="/certificates/add"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-[#FF6B35] to-orange-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-orange-600 hover:to-[#FF6B35] transition-all duration-300"
            >
              <FileText className="w-5 h-5" />
              Add Your First Certificate
            </Link>
          )}
        </div>
      )}

      {/* Table */}
      {!loading && certificates.length > 0 && (
        <>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Certificate
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Client
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Certificate #
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Expiry Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Days
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {certificates.map((cert, index) => {
                  const status = getCertificateStatus(cert?.expiryDate ? new Date(cert.expiryDate) : new Date())
                  const daysUntilExpiry = getDaysUntilExpiry(cert?.expiryDate ? new Date(cert.expiryDate) : new Date())

                  return (
                    <motion.tr
                      key={cert?.id ?? index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, delay: index * 0.03 }}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {cert?.certificateName ?? 'Unknown'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-700">{cert?.clientName ?? 'Unknown'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-700">{cert?.certificateNumber ?? 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-700">
                          {formatDate(cert?.expiryDate ? new Date(cert.expiryDate) : new Date())}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div
                          className={`text-sm font-medium ${
                            daysUntilExpiry < 0
                              ? 'text-red-600'
                              : daysUntilExpiry <= 30
                              ? 'text-orange-600'
                              : 'text-green-600'
                          }`}
                        >
                          {getDaysText(daysUntilExpiry)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/certificates/${cert?.id ?? ''}`}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="View"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          {isAdmin && (
                            <>
                              <Link
                                href={`/certificates/${cert?.id ?? ''}/edit`}
                                className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                title="Edit"
                              >
                                <Edit className="w-4 h-4" />
                              </Link>
                              <button
                                onClick={() => handleDelete(cert?.id ?? '')}
                                disabled={deletingId === cert?.id}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="px-6 py-3 border-t border-gray-200 text-sm text-gray-500">
            Showing {certificates.length} certificate{certificates.length !== 1 ? 's' : ''}
          </div>
        </>
      )}
    </div>
  )
}
