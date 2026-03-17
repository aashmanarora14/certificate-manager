'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Certificate, NotificationRecipient } from '@prisma/client'
import { X, Plus, Mail } from 'lucide-react'
import toast from 'react-hot-toast'

interface CertificateFormProps {
  certificate?: Certificate & { recipients: NotificationRecipient[] }
  mode: 'create' | 'edit'
}

export function CertificateForm({ certificate, mode }: CertificateFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    certificateName: certificate?.certificateName ?? '',
    clientName: certificate?.clientName ?? '',
    certificateNumber: certificate?.certificateNumber ?? '',
    issueDate: certificate?.issueDate
      ? new Date(certificate.issueDate).toISOString().split('T')?.[0] ?? ''
      : '',
    expiryDate: certificate?.expiryDate
      ? new Date(certificate.expiryDate).toISOString().split('T')?.[0] ?? ''
      : '',
    issuingAuthority: certificate?.issuingAuthority ?? '',
  })
  const [recipientEmails, setRecipientEmails] = useState<string[]>(
    certificate?.recipients?.map?.((r) => r?.email ?? '') ?? [''] ?? ['']
  )

  const handleAddEmail = () => {
    setRecipientEmails([...(recipientEmails ?? []), ''])
  }

  const handleRemoveEmail = (index: number) => {
    const newEmails = [...(recipientEmails ?? [])]
    newEmails.splice(index, 1)
    setRecipientEmails(newEmails)
  }

  const handleEmailChange = (index: number, value: string) => {
    const newEmails = [...(recipientEmails ?? [])]
    newEmails[index] = value
    setRecipientEmails(newEmails)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const validEmails = (recipientEmails ?? [])
        .filter((email) => email?.trim?.())
        .map((email) => email?.trim?.() ?? '')

      const url = mode === 'create'
        ? '/api/certificates'
        : `/api/certificates/${certificate?.id ?? ''}`

      const method = mode === 'create' ? 'POST' : 'PUT'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          recipientEmails: validEmails,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        toast.error(data?.error ?? 'Failed to save certificate')
        return
      }

      toast.success(
        mode === 'create'
          ? 'Certificate added successfully!'
          : 'Certificate updated successfully!'
      )
      router.push('/certificates')
      router.refresh()
    } catch (error: any) {
      toast.error('An error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="certificateName" className="block text-sm font-medium text-gray-700 mb-2">
            Certificate Name/Type *
          </label>
          <input
            id="certificateName"
            type="text"
            required
            value={formData.certificateName}
            onChange={(e) => setFormData({ ...formData, certificateName: e?.target?.value ?? '' })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent outline-none transition-all"
            placeholder="e.g., ISO 27001, SOC 2"
          />
        </div>

        <div>
          <label htmlFor="clientName" className="block text-sm font-medium text-gray-700 mb-2">
            Client/Company Name *
          </label>
          <input
            id="clientName"
            type="text"
            required
            value={formData.clientName}
            onChange={(e) => setFormData({ ...formData, clientName: e?.target?.value ?? '' })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent outline-none transition-all"
            placeholder="e.g., Acme Corporation"
          />
        </div>

        <div>
          <label htmlFor="certificateNumber" className="block text-sm font-medium text-gray-700 mb-2">
            Certificate Number *
          </label>
          <input
            id="certificateNumber"
            type="text"
            required
            value={formData.certificateNumber}
            onChange={(e) => setFormData({ ...formData, certificateNumber: e?.target?.value ?? '' })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent outline-none transition-all"
            placeholder="e.g., CERT-2024-001"
          />
        </div>

        <div>
          <label htmlFor="issuingAuthority" className="block text-sm font-medium text-gray-700 mb-2">
            Issuing Authority *
          </label>
          <input
            id="issuingAuthority"
            type="text"
            required
            value={formData.issuingAuthority}
            onChange={(e) => setFormData({ ...formData, issuingAuthority: e?.target?.value ?? '' })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent outline-none transition-all"
            placeholder="e.g., ISO, AICPA"
          />
        </div>

        <div>
          <label htmlFor="issueDate" className="block text-sm font-medium text-gray-700 mb-2">
            Issue Date *
          </label>
          <input
            id="issueDate"
            type="date"
            required
            value={formData.issueDate}
            onChange={(e) => setFormData({ ...formData, issueDate: e?.target?.value ?? '' })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent outline-none transition-all"
          />
        </div>

        <div>
          <label htmlFor="expiryDate" className="block text-sm font-medium text-gray-700 mb-2">
            Expiry Date *
          </label>
          <input
            id="expiryDate"
            type="date"
            required
            value={formData.expiryDate}
            onChange={(e) => setFormData({ ...formData, expiryDate: e?.target?.value ?? '' })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent outline-none transition-all"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Recipient Email Addresses
        </label>
        <div className="space-y-3">
          {(recipientEmails ?? ['']).map((email, index) => (
            <div key={index} className="flex gap-2">
              <div className="relative flex-1">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => handleEmailChange(index, e?.target?.value ?? '')}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent outline-none transition-all"
                  placeholder="recipient@example.com"
                />
              </div>
              {(recipientEmails ?? ['']).length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveEmail(index)}
                  className="px-4 py-3 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={handleAddEmail}
          className="mt-3 flex items-center gap-2 text-[#FF6B35] hover:text-orange-600 font-medium text-sm"
        >
          <Plus className="w-4 h-4" />
          Add Another Email
        </button>
      </div>

      <div className="flex gap-4 pt-4">
        <button
          type="submit"
          disabled={isLoading}
          className="flex-1 bg-gradient-to-r from-[#FF6B35] to-orange-600 text-white py-3 rounded-lg font-semibold hover:from-orange-600 hover:to-[#FF6B35] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading
            ? mode === 'create'
              ? 'Adding...'
              : 'Updating...'
            : mode === 'create'
            ? 'Add Certificate'
            : 'Update Certificate'}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="px-8 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
