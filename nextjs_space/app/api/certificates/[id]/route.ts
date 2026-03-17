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

    const certificate = await prisma.certificate.findFirst({
      where: {
        id: params?.id ?? '',
      },
      include: {
        recipients: true,
      },
    })

    if (!certificate) {
      return NextResponse.json(
        { error: 'Certificate not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ certificate })
  } catch (error: any) {
    console.error('Error fetching certificate:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Only admins can edit certificates' }, { status: 403 })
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

    const existing = await prisma.certificate.findFirst({
      where: {
        id: params?.id ?? '',
      },
    })

    if (!existing) {
      return NextResponse.json(
        { error: 'Certificate not found' },
        { status: 404 }
      )
    }

    await prisma.notificationRecipient.deleteMany({
      where: {
        certificateId: params?.id ?? '',
      },
    })

    const certificate = await prisma.certificate.update({
      where: {
        id: params?.id ?? '',
      },
      data: {
        certificateName,
        clientName,
        certificateNumber,
        issueDate: new Date(issueDate),
        expiryDate: new Date(expiryDate),
        issuingAuthority,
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

    return NextResponse.json({ certificate })
  } catch (error: any) {
    console.error('Error updating certificate:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Only admins can delete certificates' }, { status: 403 })
    }

    const existing = await prisma.certificate.findFirst({
      where: {
        id: params?.id ?? '',
      },
    })

    if (!existing) {
      return NextResponse.json(
        { error: 'Certificate not found' },
        { status: 404 }
      )
    }

    await prisma.certificate.delete({
      where: {
        id: params?.id ?? '',
      },
    })

    return NextResponse.json({ message: 'Certificate deleted successfully' })
  } catch (error: any) {
    console.error('Error deleting certificate:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
