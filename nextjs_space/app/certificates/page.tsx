'use client'

import { useState, useEffect, useCallback } from 'react'
import { Plus, Download } from 'lucide-react'
import Link from 'next/link'
import { CertificateTable } from './_components/certificate-table'
import { useSession } from 'next-auth/react'
import toast from 'react-hot-toast'

export default function CertificatesPage() {
  const { data: session } = useSession() || {}
  const [certificates, setCertificates] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [exporting, setExporting] = useState(false)

  const isAdmin = session?.user?.role === 'admin'

  const fetchCertificates = useCallback(async () => {
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (statusFilter !== 'all') params.set('status', statusFilter)

      const res = await fetch(`/api/certificates?${params.toString()}`)
      if (!res.ok) throw new Error('Failed to fetch')
      const data = await res.json()
      setCertificates(data.certificates ?? [])
    } catch (error: any) {
      console.error('Error fetching certificates:', error)
    } finally {
      setLoading(false)
    }
  }, [search, statusFilter])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCertificates()
    }, 300)
    return () => clearTimeout(timer)
  }, [fetchCertificates])

  const handleExport = async () => {
    setExporting(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (statusFilter !== 'all') params.set('status', statusFilter)

      const res = await fetch(`/api/certificates/export?${params.toString()}`)
      if (!res.ok) {
        const data = await res.json()
        toast.error(data?.error ?? 'Export failed')
        return
      }

      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `certificates-${new Date().toISOString().split('T')[0]}.csv`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
      toast.success('Certificates exported successfully')
    } catch (error: any) {
      toast.error('Export failed. Please try again.')
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">All Certificates</h1>
          <p className="text-gray-600">
            Manage and track all your compliance certificates
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExport}
            disabled={exporting}
            className="flex items-center gap-2 bg-gray-900 text-white px-5 py-3 rounded-lg font-semibold hover:bg-gray-800 transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50"
          >
            <Download className="w-5 h-5" />
            {exporting ? 'Exporting...' : 'Export CSV'}
          </button>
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
      </div>

      <CertificateTable
        certificates={certificates}
        loading={loading}
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        onRefresh={fetchCertificates}
        isAdmin={isAdmin}
      />
    </div>
  )
}
