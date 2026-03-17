import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || 'all'

    const where: any = {}

    if (search) {
      where.OR = [
        { certificateName: { contains: search, mode: 'insensitive' } },
        { clientName: { contains: search, mode: 'insensitive' } },
        { certificateNumber: { contains: search, mode: 'insensitive' } },
        { issuingAuthority: { contains: search, mode: 'insensitive' } },
      ]
    }

    if (status === 'active') {
      const thirtyDaysFromNow = new Date()
      thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30)
      where.expiryDate = { gt: thirtyDaysFromNow }
    } else if (status === 'expiring-soon') {
      const now = new Date()
      const thirtyDaysFromNow = new Date()
      thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30)
      where.expiryDate = { gte: now, lte: thirtyDaysFromNow }
    } else if (status === 'expired') {
      where.expiryDate = { lt: new Date() }
    }

    const certificates = await prisma.certificate.findMany({
      where,
      include: {
        recipients: true,
      },
      orderBy: {
        expiryDate: 'asc',
      },
    })

    const escapeCSV = (val: string) => {
      if (val.includes(',') || val.includes('"') || val.includes('\n')) {
        return `"${val.replace(/"/g, '""')}"`
      }
      return val
    }

    const headers = [
      'Certificate Name',
      'Client Name',
      'Certificate Number',
      'Issue Date',
      'Expiry Date',
      'Issuing Authority',
      'Status',
      'Days Until Expiry',
      'Notification Recipients',
    ]

    const rows = certificates.map((cert) => {
      const now = new Date()
      const expiry = new Date(cert.expiryDate)
      const diffMs = expiry.getTime() - now.getTime()
      const daysUntilExpiry = Math.ceil(diffMs / (1000 * 60 * 60 * 24))

      let certStatus = 'Active'
      if (daysUntilExpiry < 0) certStatus = 'Expired'
      else if (daysUntilExpiry <= 30) certStatus = 'Expiring Soon'

      const recipients = cert.recipients?.map?.((r) => r.email)?.join?.('; ') ?? ''

      return [
        escapeCSV(cert.certificateName),
        escapeCSV(cert.clientName),
        escapeCSV(cert.certificateNumber),
        cert.issueDate.toISOString().split('T')[0],
        cert.expiryDate.toISOString().split('T')[0],
        escapeCSV(cert.issuingAuthority),
        certStatus,
        String(daysUntilExpiry),
        escapeCSV(recipients),
      ]
    })

    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n')

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="certificates-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    })
  } catch (error: any) {
    console.error('Error exporting certificates:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
