import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { FileText } from 'lucide-react'
import { CertificateForm } from '@/components/certificate-form'

export default async function AddCertificatePage() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    redirect('/login')
  }

  if (session.user.role !== 'admin') {
    redirect('/certificates')
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-3 bg-[#FF6B35] rounded-lg">
            <FileText className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Add New Certificate</h1>
        </div>
        <p className="text-gray-600">
          Enter the certificate details to start tracking its expiry date
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 md:p-8">
        <CertificateForm mode="create" />
      </div>
    </div>
  )
}
