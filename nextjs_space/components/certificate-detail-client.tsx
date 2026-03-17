'use client'

import { useRouter } from 'next/navigation'
import { DocumentUpload } from '@/components/document-upload'
import { RenewalHistory } from '@/components/renewal-history'

interface CertificateDetailClientProps {
  certificateId: string
  isAdmin: boolean
  currentExpiryDate: string
}

export function CertificateDetailClient({
  certificateId,
  isAdmin,
  currentExpiryDate,
}: CertificateDetailClientProps) {
  const router = useRouter()

  return (
    <div className="space-y-6">
      <RenewalHistory
        certificateId={certificateId}
        isAdmin={isAdmin}
        currentExpiryDate={currentExpiryDate}
        onRenewed={() => router.refresh()}
      />
      <DocumentUpload
        certificateId={certificateId}
        isAdmin={isAdmin}
      />
    </div>
  )
}
