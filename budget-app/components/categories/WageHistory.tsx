'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useIonAlert } from '@ionic/react'
import {
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
  IonChip,
} from '@ionic/react'
import { addOutline, createOutline, trashOutline } from 'ionicons/icons'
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

export function WageHistory({ jobId, initialEntries, onUpdate }: WageHistoryProps) {
  const [entries, setEntries] = useState<WageHistoryEntry[]>(initialEntries)
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [presentAlert] = useIonAlert()
  const supabase = createClient()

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

  const validateDates = (
    effective: string,
    end: string | null,
    existingEntries: WageHistoryEntry[]
  ): string | null => {
    if (!effective) return 'Effective date is required'
    const effectiveDateObj = new Date(effective)
    const endDateObj = end ? new Date(end) : null
    if (endDateObj && endDateObj <= effectiveDateObj) return 'End date must be after effective date'
    const otherEntries = existingEntries.filter((e) => e.id !== editingId)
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
      const currentWage = entries.find((e) => e.end_date === null)
      if (currentWage && new Date(effectiveDate) <= new Date(currentWage.effective_date)) {
        toast.error('New wage effective date must be after the current wage effective date')
        return
      }
      let updatedCurrentWage: WageHistoryEntry | null = null
      if (currentWage) {
        const newEffectiveDate = new Date(effectiveDate)
        newEffectiveDate.setDate(newEffectiveDate.getDate() - 1)
        const previousEndDate = newEffectiveDate.toISOString().split('T')[0]
        const { data: updated, error: updateError } = await supabase
          .from('job_wage_history')
          .update({ end_date: previousEndDate })
          .eq('id', currentWage.id)
          .select()
          .single()
        if (updateError) throw updateError
        updatedCurrentWage = updated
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
      setEntries((prev) =>
        prev
          .filter((e) => e.id !== currentWage?.id)
          .concat(updatedCurrentWage ? [updatedCurrentWage] : [], [data])
      )
      toast.success('Wage entry added successfully!')
      resetForm()
      onUpdate?.()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to add wage entry')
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
      setEntries((prev) => prev.map((e) => (e.id === entryId ? data : e)))
      toast.success('Wage entry updated successfully!')
      resetForm()
      onUpdate?.()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to update wage entry')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteEntry = (entryId: string) => {
    presentAlert({
      header: 'Delete wage entry?',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: async () => {
            setIsLoading(true)
            try {
              const { error } = await supabase.from('job_wage_history').delete().eq('id', entryId)
              if (error) throw error
              setEntries((prev) => prev.filter((e) => e.id !== entryId))
              toast.success('Wage entry deleted successfully!')
              onUpdate?.()
            } catch (err: unknown) {
              toast.error(err instanceof Error ? err.message : 'Failed to delete wage entry')
            } finally {
              setIsLoading(false)
            }
          },
        },
      ],
    })
  }

  const handleStartEdit = (entry: WageHistoryEntry) => {
    setEditingId(entry.id)
    loadEntryData(entry)
    setIsAdding(false)
  }

  const sortedEntries = [...entries].sort(
    (a, b) => new Date(b.effective_date).getTime() - new Date(a.effective_date).getTime()
  )
  const currentWage = entries.find((e) => e.end_date === null)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold">Wage History</h3>
        <IonButton size="small" onClick={() => { resetForm(); setIsAdding(true) }}>
          <IonIcon icon={addOutline} slot="start" />
          Add Wage Entry
        </IonButton>
      </div>

      {currentWage && (
        <IonCard className="ion-no-margin border-l-4 border-l-[var(--ion-color-success)]">
          <IonCardContent className="ion-padding">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-medium text-[var(--ion-color-success-shade)]">Current Wage</p>
                <p className="text-xl font-bold">{formatCurrency(currentWage.wage_amount)}</p>
                <p className="text-sm text-[var(--ion-color-success)]">
                  Effective: {formatDate(currentWage.effective_date)}
                </p>
              </div>
              <IonButton fill="outline" size="small" onClick={() => handleStartEdit(currentWage)}>
                <IonIcon icon={createOutline} slot="start" />
                Edit
              </IonButton>
            </div>
          </IonCardContent>
        </IonCard>
      )}

      {isAdding && (
        <IonCard>
          <IonCardHeader>
            <IonCardTitle>Add Wage Entry</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <form onSubmit={handleAddEntry} className="space-y-2">
              <IonItem>
                <IonLabel position="stacked">Wage Amount</IonLabel>
                <IonInput
                  type="number"
                  inputMode="decimal"
                  value={wageAmount}
                  onIonInput={(e) => setWageAmount(e.detail.value ?? '')}
                  placeholder="e.g., 5000.00"
                  required
                />
              </IonItem>
              <IonItem>
                <IonLabel position="stacked">Effective Date</IonLabel>
                <IonInput
                  type="date"
                  value={effectiveDate}
                  onIonInput={(e) => setEffectiveDate(e.detail.value ?? '')}
                  required
                />
              </IonItem>
              <IonItem>
                <IonLabel position="stacked">End Date (optional)</IonLabel>
                <IonInput
                  type="date"
                  value={endDate}
                  onIonInput={(e) => setEndDate(e.detail.value ?? '')}
                />
              </IonItem>
              <IonItem>
                <IonLabel position="stacked">Notes (optional)</IonLabel>
                <IonInput
                  value={notes}
                  onIonInput={(e) => setNotes(e.detail.value ?? '')}
                  placeholder="e.g., Annual raise"
                />
              </IonItem>
              <div className="flex gap-2 pt-2">
                <IonButton type="button" fill="outline" expand="block" onClick={resetForm}>
                  Cancel
                </IonButton>
                <IonButton type="submit" expand="block" disabled={isLoading}>
                  Add Entry
                </IonButton>
              </div>
            </form>
          </IonCardContent>
        </IonCard>
      )}

      {sortedEntries.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-medium">History</h4>
          {sortedEntries.map((entry) => {
            const isCurrent = entry.end_date === null
            const isEditing = editingId === entry.id
            return (
              <IonCard key={entry.id} className={isCurrent ? 'ion-no-margin border-l-4 border-l-[var(--ion-color-success)]' : 'ion-no-margin'}>
                <IonCardContent className="ion-padding">
                  {isEditing ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault()
                        handleUpdateEntry(entry.id)
                      }}
                      className="space-y-2"
                    >
                      <IonItem>
                        <IonLabel position="stacked">Wage Amount</IonLabel>
                        <IonInput
                          type="number"
                          inputMode="decimal"
                          value={wageAmount}
                          onIonInput={(e) => setWageAmount(e.detail.value ?? '')}
                          required
                        />
                      </IonItem>
                      <IonItem>
                        <IonLabel position="stacked">Effective Date</IonLabel>
                        <IonInput
                          type="date"
                          value={effectiveDate}
                          onIonInput={(e) => setEffectiveDate(e.detail.value ?? '')}
                          required
                        />
                      </IonItem>
                      <IonItem>
                        <IonLabel position="stacked">End Date (optional)</IonLabel>
                        <IonInput
                          type="date"
                          value={endDate}
                          onIonInput={(e) => setEndDate(e.detail.value ?? '')}
                        />
                      </IonItem>
                      <IonItem>
                        <IonLabel position="stacked">Notes</IonLabel>
                        <IonInput
                          value={notes}
                          onIonInput={(e) => setNotes(e.detail.value ?? '')}
                        />
                      </IonItem>
                      <div className="flex gap-2 pt-2">
                        <IonButton type="button" fill="outline" expand="block" onClick={resetForm}>
                          Cancel
                        </IonButton>
                        <IonButton type="submit" expand="block" disabled={isLoading}>
                          Update
                        </IonButton>
                      </div>
                    </form>
                  ) : (
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-lg font-semibold">{formatCurrency(entry.wage_amount)}</p>
                          {isCurrent && (
                            <IonChip color="success">Current</IonChip>
                          )}
                        </div>
                        <p className="text-sm text-[var(--ion-color-medium)]">
                          Effective: {formatDate(entry.effective_date)}
                        </p>
                        {entry.end_date && (
                          <p className="text-sm text-[var(--ion-color-medium)]">
                            Ended: {formatDate(entry.end_date)}
                          </p>
                        )}
                        {entry.notes && (
                          <p className="text-sm text-[var(--ion-color-medium)]">Notes: {entry.notes}</p>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <IonButton fill="clear" size="small" onClick={() => handleStartEdit(entry)}>
                          <IonIcon icon={createOutline} />
                        </IonButton>
                        <IonButton fill="clear" size="small" color="danger" onClick={() => handleDeleteEntry(entry.id)}>
                          <IonIcon icon={trashOutline} />
                        </IonButton>
                      </div>
                    </div>
                  )}
                </IonCardContent>
              </IonCard>
            )
          })}
        </div>
      )}

      {sortedEntries.length === 0 && !isAdding && (
        <IonCard>
          <IonCardContent className="ion-text-center ion-padding">
            <p className="text-[var(--ion-color-medium)]">No wage history yet.</p>
            <p className="mt-2 text-sm text-[var(--ion-color-medium-shade)]">
              Add your first wage entry to track raises over time.
            </p>
          </IonCardContent>
        </IonCard>
      )}
    </div>
  )
}
