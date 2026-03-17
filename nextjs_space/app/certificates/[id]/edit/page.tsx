import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { notFound, redirect } from 'next/navigation'
import { CertificateForm } from '@/components/certificate-form'
import { Edit } from 'lucide-react'

export default async function EditCertificatePage({
  params,
}: {
  params: { id: string }
}) {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    redirect('/login')
  }

  if (session.user.role !== 'admin') {
    redirect('/certificates')
  }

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

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-3 bg-[#FF6B35] rounded-lg">
            <Edit className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Edit Certificate</h1>
        </div>
        <p className="text-gray-600">
          Update the certificate details
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 md:p-8">
        <CertificateForm certificate={certificate} mode="edit" />
      </div>
    </div>
  )
}
