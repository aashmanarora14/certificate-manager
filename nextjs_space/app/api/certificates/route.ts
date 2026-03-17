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
        user: { select: { name: true, email: true } },
      },
      orderBy: {
        expiryDate: 'asc',
      },
    })

    return NextResponse.json({ certificates })
  } catch (error: any) {
    console.error('Error fetching certificates:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Only admins can create certificates' }, { status: 403 })
    }

    const body = await req.json()
    const {
      certificateName,
      clientName,
      certificateNumber,
      issueDate,
      expiryDate,
      issuingAuthority,
      recipientEmails,
    } = body ?? {}

    if (!certificateName || !clientName || !certificateNumber || !issueDate || !expiryDate || !issuingAuthority) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      )
    }

    const certificate = await prisma.certificate.create({
      data: {
        certificateName,
        clientName,
        certificateNumber,
        issueDate: new Date(issueDate),
        expiryDate: new Date(expiryDate),
        issuingAuthority,
        createdBy: session.user.id,
        recipients: {
          create: (recipientEmails ?? []).map((email: string) => ({
            email: email.trim(),
          })),
        },
      },
      include: {
        recipients: true,
      },
    })

    return NextResponse.json({ certificate }, { status: 201 })
  } catch (error: any) {
    console.error('Error creating certificate:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
