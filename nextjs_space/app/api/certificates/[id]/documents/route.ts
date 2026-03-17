import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getFileUrl, deleteFile } from '@/lib/s3'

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

    const documents = await prisma.certificateDocument.findMany({
      where: { certificateId: params?.id ?? '' },
      orderBy: { createdAt: 'desc' },
    })

    // Generate download URLs on the fly
    const documentsWithUrls = await Promise.all(
      documents.map(async (doc) => {
        const downloadUrl = await getFileUrl(doc.cloudStoragePath, doc.isPublic)
        return {
          ...doc,
          downloadUrl,
        }
      })
    )

    return NextResponse.json({ documents: documentsWithUrls })
  } catch (error: any) {
    console.error('Error fetching documents:', error)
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
    const { fileName, fileSize, fileType, cloudStoragePath, isPublic } = body ?? {}

    if (!fileName || !fileSize || !fileType || !cloudStoragePath) {
      return NextResponse.json(
        { error: 'All file details are required' },
        { status: 400 }
      )
    }

    // Verify certificate exists
    const certificate = await prisma.certificate.findUnique({
      where: { id: params?.id ?? '' },
    })

    if (!certificate) {
      return NextResponse.json({ error: 'Certificate not found' }, { status: 404 })
    }

    const document = await prisma.certificateDocument.create({
      data: {
        certificateId: params?.id ?? '',
        fileName,
        fileSize,
        fileType,
        cloudStoragePath,
        isPublic: isPublic ?? false,
        uploadedBy: session.user.id,
      },
    })

    return NextResponse.json({ document }, { status: 201 })
  } catch (error: any) {
    console.error('Error saving document:', error)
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

    if (!session?.user?.id || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const documentId = searchParams.get('documentId')

    if (!documentId) {
      return NextResponse.json({ error: 'documentId is required' }, { status: 400 })
    }

    const document = await prisma.certificateDocument.findFirst({
      where: {
        id: documentId,
        certificateId: params?.id ?? '',
      },
    })

    if (!document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 })
    }

    // Delete from S3
    try {
      await deleteFile(document.cloudStoragePath)
    } catch (e: any) {
      console.error('Error deleting file from S3:', e)
    }

    // Delete DB record
    await prisma.certificateDocument.delete({
      where: { id: documentId },
    })

    return NextResponse.json({ message: 'Document deleted successfully' })
  } catch (error: any) {
    console.error('Error deleting document:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
