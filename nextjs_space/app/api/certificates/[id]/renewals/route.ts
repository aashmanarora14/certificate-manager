import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const renewals = await prisma.renewalHistory.findMany({
      where: { certificateId: params?.id ?? '' },
      orderBy: { renewalDate: 'desc' },
    })

    return NextResponse.json({ renewals })
  } catch (error: any) {
    console.error('Error fetching renewals:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { newExpiryDate, notes } = body ?? {}

    if (!newExpiryDate) {
      return NextResponse.json(
        { error: 'New expiry date is required' },
        { status: 400 }
      )
    }

    // Get current certificate
    const certificate = await prisma.certificate.findUnique({
      where: { id: params?.id ?? '' },
    })

    if (!certificate) {
      return NextResponse.json({ error: 'Certificate not found' }, { status: 404 })
    }

    const previousExpiryDate = certificate.expiryDate

    // Create renewal record and update certificate expiry in a transaction
    const [renewal] = await prisma.$transaction([
      prisma.renewalHistory.create({
        data: {
          certificateId: params?.id ?? '',
          previousExpiryDate,
          newExpiryDate: new Date(newExpiryDate),
          notes: notes ?? null,
          renewedBy: session.user.id,
        },
      }),
      prisma.certificate.update({
        where: { id: params?.id ?? '' },
        data: {
          expiryDate: new Date(newExpiryDate),
        },
      }),
    ])

    return NextResponse.json({ renewal }, { status: 201 })
  } catch (error: any) {
    console.error('Error creating renewal:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
