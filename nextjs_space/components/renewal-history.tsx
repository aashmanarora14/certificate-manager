'use client'

import { useState } from 'react'
import { History, Plus, Calendar, ChevronDown, ChevronUp, Loader2, RefreshCcw } from 'lucide-react'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'

interface RenewalData {
  id: string
  previousExpiryDate: string
  newExpiryDate: string
  renewalDate: string
  notes: string | null
  renewedBy: string
  createdAt: string
}

interface RenewalHistoryProps {
  certificateId: string
  isAdmin: boolean
  currentExpiryDate: string
  onRenewed?: () => void
}

export function RenewalHistory({ certificateId, isAdmin, currentExpiryDate, onRenewed }: RenewalHistoryProps) {
  const [renewals, setRenewals] = useState<RenewalData[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [expanded, setExpanded] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [newExpiryDate, setNewExpiryDate] = useState('')
  const [notes, setNotes] = useState('')

  const fetchRenewals = async () => {
    try {
      const res = await fetch(`/api/certificates/${certificateId}/renewals`)
      if (!res.ok) throw new Error('Failed to fetch')
      const data = await res.json()
      setRenewals(data.renewals ?? [])
    } catch (error: any) {
      console.error('Error fetching renewals:', error)
    } finally {
      setLoading(false)
    }
  }

  // Fetch on mount
  useState(() => {
    fetchRenewals()
  })

  const handleSubmitRenewal = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!newExpiryDate) {
      toast.error('New expiry date is required')
      return
    }

    const newDate = new Date(newExpiryDate)
    if (newDate <= new Date()) {
      toast.error('New expiry date must be in the future')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch(`/api/certificates/${certificateId}/renewals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          newExpiryDate,
          notes: notes || null,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        toast.error(data?.error ?? 'Failed to record renewal')
        return
      }

      toast.success('Certificate renewed successfully! Expiry date updated.')
      setShowForm(false)
      setNewExpiryDate('')
      setNotes('')
      fetchRenewals()
      if (onRenewed) onRenewed()
    } catch (error: any) {
      toast.error('An error occurred')
    } finally {
      setSubmitting(false)
    }
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div
        className="px-6 py-4 border-b border-gray-200 flex items-center justify-between cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <History className="w-5 h-5 text-[#FF6B35]" />
          Renewal History
          {renewals.length > 0 && (
            <span className="text-sm font-normal text-gray-500">({renewals.length})</span>
          )}
        </h3>
        <div className="flex items-center gap-2">
          {isAdmin && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                setShowForm(!showForm)
                setExpanded(true)
              }}
              className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium bg-[#FF6B35] text-white rounded-lg hover:bg-orange-600 transition-colors"
            >
              <RefreshCcw className="w-3.5 h-3.5" />
              Record Renewal
            </button>
          )}
          {expanded ? (
            <ChevronUp className="w-5 h-5 text-gray-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-400" />
          )}
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-6">
              {/* Renewal Form */}
              {showForm && isAdmin && (
                <motion.form
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onSubmit={handleSubmitRenewal}
                  className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-lg space-y-4"
                >
                  <h4 className="text-sm font-semibold text-gray-900">Record Certificate Renewal</h4>
                  <p className="text-xs text-gray-500">
                    Current expiry: <span className="font-medium">{formatDate(currentExpiryDate)}</span>.
                    Recording a renewal will update the certificate&apos;s expiry date.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">New Expiry Date *</label>
                      <input
                        type="date"
                        value={newExpiryDate}
                        onChange={(e) => setNewExpiryDate(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent text-gray-900"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Notes (optional)</label>
                      <input
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="e.g., Renewed for 3 years"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent text-gray-900 placeholder-gray-400"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-4 py-2 bg-[#FF6B35] text-white rounded-lg text-sm font-medium hover:bg-orange-600 transition-colors disabled:opacity-50"
                    >
                      {submitting ? 'Saving...' : 'Confirm Renewal'}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setShowForm(false); setNewExpiryDate(''); setNotes('') }}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </motion.form>
              )}

              {/* Loading */}
              {loading && (
                <div className="text-center py-6">
                  <Loader2 className="w-6 h-6 text-[#FF6B35] animate-spin mx-auto mb-2" />
                  <p className="text-sm text-gray-500">Loading history...</p>
                </div>
              )}

              {/* Empty state */}
              {!loading && renewals.length === 0 && (
                <div className="text-center py-8">
                  <History className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">No renewal history yet</p>
                  <p className="text-gray-400 text-xs mt-1">Renewal records will appear here when the certificate is renewed</p>
                </div>
              )}

              {/* Timeline */}
              {!loading && renewals.length > 0 && (
                <div className="relative">
                  <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200" />
                  <div className="space-y-4">
                    {renewals.map((renewal, index) => (
                      <motion.div
                        key={renewal.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.2, delay: index * 0.05 }}
                        className="relative pl-10"
                      >
                        <div className="absolute left-2.5 top-2 w-3 h-3 bg-[#FF6B35] rounded-full border-2 border-white shadow" />
                        <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                          <div className="flex items-center gap-2 mb-1">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <span className="text-sm font-medium text-gray-900">
                              Renewed on {formatDate(renewal.renewalDate)}
                            </span>
                          </div>
                          <div className="text-xs text-gray-600 space-y-0.5">
                            <p>
                              <span className="text-red-500 line-through">{formatDate(renewal.previousExpiryDate)}</span>
                              {' → '}
                              <span className="text-green-600 font-medium">{formatDate(renewal.newExpiryDate)}</span>
                            </p>
                            {renewal.notes && (
                              <p className="text-gray-500 italic mt-1">{renewal.notes}</p>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
