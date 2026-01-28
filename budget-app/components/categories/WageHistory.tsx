'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { formatCurrency } from '@/lib/utils/currency'
import { formatDate } from '@/lib/utils/date'
import toast from 'react-hot-toast'

export interface WageHistoryEntry {
  id: string
  job_id: string
  wage_amount: number
  effective_date: string
  end_date: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

interface WageHistoryProps {
  jobId: string
  initialEntries: WageHistoryEntry[]
  onUpdate?: () => void
}

/**
 * Wage history component for tracking raises over time
 * [UPDATED - Enhanced Categories & Jobs - 2025-01-22]
 * Mobile-first design with timeline view
 */
export function WageHistory({ jobId, initialEntries, onUpdate }: WageHistoryProps) {
  const [entries, setEntries] = useState<WageHistoryEntry[]>(initialEntries)
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const supabase = createClient()

  // Form state
  const [wageAmount, setWageAmount] = useState('')
  const [effectiveDate, setEffectiveDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    setEntries(initialEntries)
  }, [initialEntries])

  const resetForm = () => {
    setWageAmount('')
    setEffectiveDate('')
    setEndDate('')
    setNotes('')
    setIsAdding(false)
    setEditingId(null)
  }

  const loadEntryData = (entry: WageHistoryEntry) => {
    setWageAmount(entry.wage_amount.toString())
    setEffectiveDate(entry.effective_date)
    setEndDate(entry.end_date || '')
    setNotes(entry.notes || '')
  }

  const validateDates = (effective: string, end: string | null, existingEntries: WageHistoryEntry[]): string | null => {
    if (!effective) {
      return 'Effective date is required'
    }

    const effectiveDateObj = new Date(effective)
    const endDateObj = end ? new Date(end) : null

    if (endDateObj && endDateObj <= effectiveDateObj) {
      return 'End date must be after effective date'
    }

    // Check for overlapping dates with existing entries (excluding current entry if editing)
    const otherEntries = existingEntries.filter(e => e.id !== editingId)
    for (const entry of otherEntries) {
      const entryStart = new Date(entry.effective_date)
      const entryEnd = entry.end_date ? new Date(entry.end_date) : new Date('9999-12-31')

      if (effectiveDateObj < entryEnd && (!endDateObj || endDateObj > entryStart)) {
        return 'This date range overlaps with an existing wage entry'
      }
    }

    return null
  }

  const handleAddEntry = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const validationError = validateDates(effectiveDate, endDate || null, entries)
      if (validationError) {
        toast.error(validationError)
        return
      }

      // When adding a new entry, if there's a current wage (end_date is null), we need to set its end_date
      const currentWage = entries.find(e => e.end_date === null)
      if (currentWage && new Date(effectiveDate) <= new Date(currentWage.effective_date)) {
        toast.error('New wage effective date must be after the current wage effective date')
        return
      }

      // Update current wage's end_date to be the day before the new effective date
      let updatedCurrentWage = currentWage
      if (currentWage) {
        const newEffectiveDate = new Date(effectiveDate)
        newEffectiveDate.setDate(newEffectiveDate.getDate() - 1)
        const previousEndDate = newEffectiveDate.toISOString().split('T')[0]

        const { data: updatedWage, error: updateError } = await supabase
          .from('job_wage_history')
          .update({ end_date: previousEndDate })
          .eq('id', currentWage.id)
          .select()
          .single()

        if (updateError) throw updateError
        updatedCurrentWage = updatedWage
      }

      const { data, error } = await supabase
        .from('job_wage_history')
        .insert({
          job_id: jobId,
          wage_amount: parseFloat(wageAmount),
          effective_date: effectiveDate,
          end_date: endDate || null,
          notes: notes.trim() || null,
        })
        .select()
        .single()

      if (error) throw error

      // Update entries: replace current wage with updated one, add new entry
      const updatedEntries = entries
        .filter(e => e.id !== currentWage?.id)
        .concat(updatedCurrentWage ? [updatedCurrentWage] : [], [data])
      
      setEntries(updatedEntries)
      toast.success('Wage entry added successfully!')
      resetForm()
      onUpdate?.()
    } catch (error: any) {
      toast.error(error.message || 'Failed to add wage entry')
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdateEntry = async (entryId: string) => {
    setIsLoading(true)

    try {
      const validationError = validateDates(effectiveDate, endDate || null, entries)
      if (validationError) {
        toast.error(validationError)
        return
      }

      const { data, error } = await supabase
        .from('job_wage_history')
        .update({
          wage_amount: parseFloat(wageAmount),
          effective_date: effectiveDate,
          end_date: endDate || null,
          notes: notes.trim() || null,
        })
        .eq('id', entryId)
        .select()
        .single()

      if (error) throw error

      setEntries(entries.map(e => e.id === entryId ? data : e))
      toast.success('Wage entry updated successfully!')
      resetForm()
      onUpdate?.()
    } catch (error: any) {
      toast.error(error.message || 'Failed to update wage entry')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteEntry = async (entryId: string) => {
    if (!confirm('Are you sure you want to delete this wage entry?')) {
      return
    }

    setIsLoading(true)
    try {
      const { error } = await supabase
        .from('job_wage_history')
        .delete()
        .eq('id', entryId)

      if (error) throw error

      setEntries(entries.filter(e => e.id !== entryId))
      toast.success('Wage entry deleted successfully!')
      onUpdate?.()
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete wage entry')
    } finally {
      setIsLoading(false)
    }
  }

  const handleStartEdit = (entry: WageHistoryEntry) => {
    setEditingId(entry.id)
    loadEntryData(entry)
    setIsAdding(false)
  }

  // Sort entries by effective_date (most recent first)
  const sortedEntries = [...entries].sort((a, b) => {
    return new Date(b.effective_date).getTime() - new Date(a.effective_date).getTime()
  })

  const currentWage = entries.find(e => e.end_date === null)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Wage History</h3>
          <p className="text-sm text-gray-500 mt-1">
            Track raises and wage changes over time
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => {
            resetForm()
            setIsAdding(true)
          }}
        >
          Add Wage Entry
        </Button>
      </div>

      {currentWage && (
        <Card className="p-4 bg-green-50 border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-800">Current Wage</p>
              <p className="text-2xl font-bold text-green-900 mt-1">
                {formatCurrency(currentWage.wage_amount)}
              </p>
              <p className="text-sm text-green-700 mt-1">
                Effective: {formatDate(currentWage.effective_date)}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleStartEdit(currentWage)}
            >
              Edit
            </Button>
          </div>
        </Card>
      )}

      {isAdding && (
        <Card className="p-4">
          <h4 className="text-md font-semibold text-gray-900 mb-4">Add New Wage Entry</h4>
          <form onSubmit={handleAddEntry} className="space-y-4">
            <Input
              label="Wage Amount"
              type="number"
              step="0.01"
              min="0"
              value={wageAmount}
              onChange={(e) => setWageAmount(e.target.value)}
              placeholder="e.g., 5000.00"
              required
            />
            <Input
              label="Effective Date"
              type="date"
              value={effectiveDate}
              onChange={(e) => setEffectiveDate(e.target.value)}
              required
            />
            <Input
              label="End Date (optional - leave blank for current wage)"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
            <Input
              label="Notes (optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Annual raise, Promotion"
            />
            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={resetForm}
              >
                Cancel
              </Button>
              <Button type="submit" className="flex-1" isLoading={isLoading}>
                Add Entry
              </Button>
            </div>
          </form>
        </Card>
      )}

      {sortedEntries.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-gray-700">History</h4>
          {sortedEntries.map((entry, index) => {
            const isCurrent = entry.end_date === null
            const isEditing = editingId === entry.id

            return (
              <Card key={entry.id} className={`p-4 ${isCurrent ? 'border-green-300 bg-green-50' : ''}`}>
                {isEditing ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      handleUpdateEntry(entry.id)
                    }}
                    className="space-y-4"
                  >
                    <Input
                      label="Wage Amount"
                      type="number"
                      step="0.01"
                      min="0"
                      value={wageAmount}
                      onChange={(e) => setWageAmount(e.target.value)}
                      required
                    />
                    <Input
                      label="Effective Date"
                      type="date"
                      value={effectiveDate}
                      onChange={(e) => setEffectiveDate(e.target.value)}
                      required
                    />
                    <Input
                      label="End Date (optional)"
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                    />
                    <Input
                      label="Notes (optional)"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                    <div className="flex gap-3 pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        className="flex-1"
                        onClick={resetForm}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" className="flex-1" isLoading={isLoading}>
                        Update
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-lg font-semibold text-gray-900">
                          {formatCurrency(entry.wage_amount)}
                        </p>
                        {isCurrent && (
                          <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                            Current
                          </span>
                        )}
                      </div>
                      <div className="mt-2 space-y-1">
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">Effective:</span> {formatDate(entry.effective_date)}
                        </p>
                        {entry.end_date && (
                          <p className="text-sm text-gray-600">
                            <span className="font-medium">Ended:</span> {formatDate(entry.end_date)}
                          </p>
                        )}
                        {entry.notes && (
                          <p className="text-sm text-gray-600">
                            <span className="font-medium">Notes:</span> {entry.notes}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleStartEdit(entry)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleDeleteEntry(entry.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}

      {sortedEntries.length === 0 && !isAdding && (
        <Card>
          <div className="text-center py-8">
            <p className="text-gray-500">No wage history yet.</p>
            <p className="mt-2 text-sm text-gray-400">
              Add your first wage entry to track raises over time.
            </p>
          </div>
        </Card>
      )}
    </div>
  )
}

