'use client'

import { useState, useRef } from 'react'
import { Upload, FileText, Trash2, Download, Loader2, File, Image as ImageIcon } from 'lucide-react'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'

interface DocumentData {
  id: string
  fileName: string
  fileSize: number
  fileType: string
  cloudStoragePath: string
  isPublic: boolean
  createdAt: string
  downloadUrl: string
}

interface DocumentUploadProps {
  certificateId: string
  isAdmin: boolean
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

function getFileIcon(fileType: string) {
  if (fileType.startsWith('image/')) return <ImageIcon className="w-5 h-5 text-blue-500" />
  return <File className="w-5 h-5 text-orange-500" />
}

export function DocumentUpload({ certificateId, isAdmin }: DocumentUploadProps) {
  const [documents, setDocuments] = useState<DocumentData[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const fetchDocuments = async () => {
    try {
      const res = await fetch(`/api/certificates/${certificateId}/documents`)
      if (!res.ok) throw new Error('Failed to fetch')
      const data = await res.json()
      setDocuments(data.documents ?? [])
    } catch (error: any) {
      console.error('Error fetching documents:', error)
    } finally {
      setLoading(false)
    }
  }

  // Fetch on mount
  useState(() => {
    fetchDocuments()
  })

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file size (max 100MB for presigned URL)
    if (file.size > 100 * 1024 * 1024) {
      toast.error('File size must be less than 100MB')
      return
    }

    // Validate file type
    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/webp',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ]
    if (!allowedTypes.includes(file.type)) {
      toast.error('Only PDF, images (JPG, PNG, WebP), and Word documents are allowed')
      return
    }

    setUploading(true)
    try {
      // Step 1: Get presigned URL
      const presignedRes = await fetch('/api/upload/presigned', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          contentType: file.type,
          isPublic: false,
        }),
      })

      if (!presignedRes.ok) {
        const data = await presignedRes.json()
        toast.error(data?.error ?? 'Failed to get upload URL')
        return
      }

      const { uploadUrl, cloudStoragePath } = await presignedRes.json()

      // Step 2: Upload file directly to S3
      // Check if content-disposition is in signed headers
      const urlObj = new URL(uploadUrl)
      const signedHeaders = urlObj.searchParams.get('X-Amz-SignedHeaders') || ''
      const headers: Record<string, string> = {
        'Content-Type': file.type,
      }
      if (signedHeaders.includes('content-disposition')) {
        headers['Content-Disposition'] = 'attachment'
      }

      const uploadRes = await fetch(uploadUrl, {
        method: 'PUT',
        headers,
        body: file,
      })

      if (!uploadRes.ok) {
        toast.error('Failed to upload file to storage')
        return
      }

      // Step 3: Save document record
      const saveRes = await fetch(`/api/certificates/${certificateId}/documents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          fileSize: file.size,
          fileType: file.type,
          cloudStoragePath,
          isPublic: false,
        }),
      })

      if (!saveRes.ok) {
        const data = await saveRes.json()
        toast.error(data?.error ?? 'Failed to save document record')
        return
      }

      toast.success('Document uploaded successfully')
      fetchDocuments()
    } catch (error: any) {
      console.error('Upload error:', error)
      toast.error('An error occurred during upload')
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleDelete = async (documentId: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return

    setDeletingId(documentId)
    try {
      const res = await fetch(
        `/api/certificates/${certificateId}/documents?documentId=${documentId}`,
        { method: 'DELETE' }
      )

      if (!res.ok) {
        const data = await res.json()
        toast.error(data?.error ?? 'Failed to delete document')
        return
      }

      toast.success('Document deleted')
      fetchDocuments()
    } catch (error: any) {
      toast.error('An error occurred')
    } finally {
      setDeletingId(null)
    }
  }

  const handleDownload = (doc: DocumentData) => {
    const a = document.createElement('a')
    a.href = doc.downloadUrl
    a.download = doc.fileName
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <FileText className="w-5 h-5 text-[#FF6B35]" />
          Documents
        </h3>
        {isAdmin && (
          <div>
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleUpload}
              accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
              className="hidden"
              id="doc-upload"
            />
            <label
              htmlFor="doc-upload"
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-all ${
                uploading
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-[#FF6B35] text-white hover:bg-orange-600'
              }`}
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Upload Document
                </>
              )}
            </label>
          </div>
        )}
      </div>

      <div className="p-6">
        {loading && (
          <div className="text-center py-6">
            <Loader2 className="w-6 h-6 text-[#FF6B35] animate-spin mx-auto mb-2" />
            <p className="text-sm text-gray-500">Loading documents...</p>
          </div>
        )}

        {!loading && documents.length === 0 && (
          <div className="text-center py-8">
            <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">No documents attached yet</p>
            {isAdmin && (
              <p className="text-gray-400 text-xs mt-1">Upload PDF, images, or Word documents</p>
            )}
          </div>
        )}

        {!loading && documents.length > 0 && (
          <div className="space-y-3">
            <AnimatePresence>
              {documents.map((doc) => (
                <motion.div
                  key={doc.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    {getFileIcon(doc.fileType)}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{doc.fileName}</p>
                      <p className="text-xs text-gray-500">
                        {formatFileSize(doc.fileSize)} • {new Date(doc.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleDownload(doc)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Download"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    {isAdmin && (
                      <button
                        onClick={() => handleDelete(doc.id)}
                        disabled={deletingId === doc.id}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  )
}
