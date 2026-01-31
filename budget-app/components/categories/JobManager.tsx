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
  IonSelect,
  IonSelectOption,
  IonButton,
  IonIcon,
} from '@ionic/react'
import { addOutline, createOutline, trashOutline } from 'ionicons/icons'
import { WageHistory, type WageHistoryEntry } from '@/components/categories/WageHistory'
import toast from 'react-hot-toast'

interface Job {
  id: string
  name: string
  company: string | null
  notes: string | null
  wage_amount: number | null
  payment_schedule: 'weekly' | 'biweekly' | 'monthly' | null
  pay_day: number | null
  starting_date: string | null
  end_date: string | null
}

interface JobManagerProps {
  initialJobs: Job[]
}

export function JobManager({ initialJobs }: JobManagerProps) {
  const [jobs, setJobs] = useState(initialJobs)
  const [isAddingJob, setIsAddingJob] = useState(false)
  const [editingJob, setEditingJob] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [wageHistory, setWageHistory] = useState<Record<string, WageHistoryEntry[]>>({})
  const [expandedJobs, setExpandedJobs] = useState<Set<string>>(new Set())
  const [presentAlert] = useIonAlert()
  const supabase = createClient()

  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [notes, setNotes] = useState('')
  const [wageAmount, setWageAmount] = useState('')
  const [paymentSchedule, setPaymentSchedule] = useState<'weekly' | 'biweekly' | 'monthly'>('monthly')
  const [payDay, setPayDay] = useState('')
  const [startingDate, setStartingDate] = useState('')
  const [endDate, setEndDate] = useState('')

  useEffect(() => {
    const loadWageHistory = async () => {
      if (jobs.length === 0) return
      const jobIds = jobs.map((j) => j.id).filter(Boolean)
      if (jobIds.length === 0) return
      const { data, error } = await supabase
        .from('job_wage_history')
        .select('*')
        .in('job_id', jobIds)
        .order('effective_date', { ascending: false })
      if (error) {
        console.error('Error loading wage history:', error)
        return
      }
      const historyMap: Record<string, WageHistoryEntry[]> = {}
      data?.forEach((entry) => {
        if (!historyMap[entry.job_id]) historyMap[entry.job_id] = []
        historyMap[entry.job_id].push(entry)
      })
      setWageHistory(historyMap)
    }
    loadWageHistory()
  }, [jobs, supabase])

  const resetForm = () => {
    setName('')
    setCompany('')
    setNotes('')
    setWageAmount('')
    setPaymentSchedule('monthly')
    setPayDay('')
    setStartingDate('')
    setEndDate('')
    setIsAddingJob(false)
    setEditingJob(null)
  }

  const loadJobData = (job: Job) => {
    setName(job.name)
    setCompany(job.company || '')
    setNotes(job.notes || '')
    setWageAmount(job.wage_amount?.toString() || '')
    setPaymentSchedule(job.payment_schedule || 'monthly')
    setPayDay(job.pay_day?.toString() || '')
    setStartingDate(job.starting_date || '')
    setEndDate(job.end_date || '')
  }

  const handleWageHistoryUpdate = async (jobId: string) => {
    const { data, error } = await supabase
      .from('job_wage_history')
      .select('*')
      .eq('job_id', jobId)
      .order('effective_date', { ascending: false })
    if (error) return
    setWageHistory((prev) => ({ ...prev, [jobId]: data || [] }))
  }

  const handleAddJob = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')
      if (!name.trim()) throw new Error('Job name is required')
      if (startingDate && endDate && new Date(endDate) <= new Date(startingDate)) {
        throw new Error('End date must be after starting date')
      }
      const { data, error } = await supabase
        .from('jobs')
        .insert({
          user_id: user.id,
          name: name.trim(),
          company: company.trim() || null,
          notes: notes.trim() || null,
          wage_amount: wageAmount ? parseFloat(wageAmount) : null,
          payment_schedule: paymentSchedule,
          pay_day: payDay ? parseInt(payDay) : null,
          starting_date: startingDate || null,
          end_date: endDate || null,
        })
        .select()
        .single()
      if (error) throw error
      setJobs((j) => [...j, data])
      toast.success('Job added successfully!')
      resetForm()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to add job')
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdateJob = async (jobId: string) => {
    setIsLoading(true)
    try {
      if (!name.trim()) throw new Error('Job name is required')
      if (startingDate && endDate && new Date(endDate) <= new Date(startingDate)) {
        throw new Error('End date must be after starting date')
      }
      const { data, error } = await supabase
        .from('jobs')
        .update({
          name: name.trim(),
          company: company.trim() || null,
          notes: notes.trim() || null,
          wage_amount: wageAmount ? parseFloat(wageAmount) : null,
          payment_schedule: paymentSchedule,
          pay_day: payDay ? parseInt(payDay) : null,
          starting_date: startingDate || null,
          end_date: endDate || null,
        })
        .eq('id', jobId)
        .select()
        .single()
      if (error) throw error
      setJobs((j) => j.map((job) => (job.id === jobId ? data : job)))
      toast.success('Job updated successfully!')
      resetForm()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to update job')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteJob = (jobId: string) => {
    presentAlert({
      header: 'Delete job?',
      message: 'This will not delete associated income entries.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: async () => {
            setIsLoading(true)
            try {
              const { error } = await supabase.from('jobs').delete().eq('id', jobId)
              if (error) throw error
              setJobs((j) => j.filter((job) => job.id !== jobId))
              toast.success('Job deleted successfully!')
            } catch (err: unknown) {
              toast.error(err instanceof Error ? err.message : 'Failed to delete job')
            } finally {
              setIsLoading(false)
            }
          },
        },
      ],
    })
  }

  const handleStartEdit = (job: Job) => {
    setEditingJob(job.id)
    loadJobData(job)
    setIsAddingJob(false)
  }

  const getPayDayLabel = (schedule: string | null) => {
    if (!schedule) return 'Pay Day'
    if (schedule === 'monthly') return 'Day of Month (1-31)'
    return 'Day of Week (0-6)'
  }

  const getPayDayPlaceholder = (schedule: string | null) => {
    if (!schedule) return ''
    if (schedule === 'monthly') return 'e.g., 1, 15, 31'
    return 'e.g., 0 (Sun), 5 (Fri)'
  }

  const handleGenerateIncome = () => {
    presentAlert({
      header: 'Generate income entries?',
      message: 'This will generate income for the next 3 months based on your job payment schedules.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Generate',
          handler: async () => {
            setIsLoading(true)
            try {
              const res = await fetch('/api/jobs/generate-income', { method: 'POST' })
              const data = await res.json()
              if (!res.ok) throw new Error(data.error || 'Failed to generate income entries')
              toast.success(`Generated ${data.generated} income entries!`)
            } catch (err: unknown) {
              toast.error(err instanceof Error ? err.message : 'Failed to generate income entries')
            } finally {
              setIsLoading(false)
            }
          },
        },
      ],
    })
  }

  const hasJobsWithSchedule = jobs.some(
    (job) =>
      job.payment_schedule && job.wage_amount && job.pay_day !== null && job.starting_date
  )

  const formFields = (
    <>
      <IonItem>
        <IonLabel position="stacked">Job Name</IonLabel>
        <IonInput
          value={name}
          onIonInput={(e) => setName(e.detail.value ?? '')}
          placeholder="e.g., Software Engineer"
          required
        />
      </IonItem>
      <IonItem>
        <IonLabel position="stacked">Company (optional)</IonLabel>
        <IonInput
          value={company}
          onIonInput={(e) => setCompany(e.detail.value ?? '')}
          placeholder="e.g., Acme Corp"
        />
      </IonItem>
      <IonItem>
        <IonLabel position="stacked">Wage/Salary (optional)</IonLabel>
        <IonInput
          type="number"
          inputMode="decimal"
          value={wageAmount}
          onIonInput={(e) => setWageAmount(e.detail.value ?? '')}
          placeholder="e.g., 5000.00"
        />
      </IonItem>
      <IonItem>
        <IonLabel position="stacked">Payment Schedule</IonLabel>
        <IonSelect
          value={paymentSchedule}
          onIonChange={(e) => setPaymentSchedule(e.detail.value)}
          interface="action-sheet"
          placeholder="Select"
        >
          <IonSelectOption value="weekly">Weekly</IonSelectOption>
          <IonSelectOption value="biweekly">Biweekly</IonSelectOption>
          <IonSelectOption value="monthly">Monthly</IonSelectOption>
        </IonSelect>
      </IonItem>
      <IonItem>
        <IonLabel position="stacked">{getPayDayLabel(paymentSchedule)}</IonLabel>
        <IonInput
          type="number"
          value={payDay}
          onIonInput={(e) => setPayDay(e.detail.value ?? '')}
          placeholder={getPayDayPlaceholder(paymentSchedule)}
          min={paymentSchedule === 'monthly' ? 1 : 0}
          max={paymentSchedule === 'monthly' ? 31 : 6}
        />
      </IonItem>
      <IonItem>
        <IonLabel position="stacked">Starting Date (optional)</IonLabel>
        <IonInput
          type="date"
          value={startingDate}
          onIonInput={(e) => setStartingDate(e.detail.value ?? '')}
        />
      </IonItem>
      <IonItem>
        <IonLabel position="stacked">End Date (optional)</IonLabel>
        <IonInput
          type="date"
          value={endDate}
          onIonInput={(e) => setEndDate(e.detail.value ?? '')}
          min={startingDate || undefined}
        />
      </IonItem>
      <IonItem>
        <IonLabel position="stacked">Notes (optional)</IonLabel>
        <IonInput
          value={notes}
          onIonInput={(e) => setNotes(e.detail.value ?? '')}
          placeholder="Additional notes"
        />
      </IonItem>
    </>
  )

  return (
    <div className="space-y-4">
      <div className="ion-padding-horizontal ion-padding-bottom flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold">Jobs</h2>
          <p className="text-sm text-[var(--ion-color-medium)]">
            Manage jobs and automatic income tracking
          </p>
        </div>
        <div className="flex gap-2">
          {hasJobsWithSchedule && (
            <IonButton fill="outline" onClick={handleGenerateIncome} disabled={isLoading}>
              Generate Income
            </IonButton>
          )}
          <IonButton
            onClick={() => {
              resetForm()
              setIsAddingJob(true)
            }}
          >
            <IonIcon icon={addOutline} slot="start" />
            Add Job
          </IonButton>
        </div>
      </div>

      {isAddingJob && (
        <IonCard>
          <IonCardHeader>
            <IonCardTitle>Add New Job</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <form onSubmit={handleAddJob} className="space-y-2">
              {formFields}
              <div className="flex gap-2 pt-4">
                <IonButton type="button" fill="outline" expand="block" onClick={resetForm}>
                  Cancel
                </IonButton>
                <IonButton type="submit" expand="block" disabled={isLoading}>
                  Create Job
                </IonButton>
              </div>
            </form>
          </IonCardContent>
        </IonCard>
      )}

      {jobs.map((job) => (
        <IonCard key={job.id}>
          <IonCardContent className="ion-padding">
            {editingJob === job.id ? (
              <>
                <IonCardTitle className="ion-padding-bottom">Edit Job</IonCardTitle>
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    handleUpdateJob(job.id)
                  }}
                  className="space-y-2"
                >
                  {formFields}
                  <div className="flex gap-2 pt-4">
                    <IonButton type="button" fill="outline" expand="block" onClick={resetForm}>
                      Cancel
                    </IonButton>
                    <IonButton type="submit" expand="block" disabled={isLoading}>
                      Update Job
                    </IonButton>
                  </div>
                </form>
              </>
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold">{job.name}</h3>
                    {job.company && (
                      <p className="text-sm text-[var(--ion-color-medium)]">{job.company}</p>
                    )}
                    <div className="mt-2 space-y-1 text-sm">
                      {job.wage_amount != null && (
                        <p>
                          <span className="font-medium">Amount:</span> $
                          {job.wage_amount.toFixed(2)}
                        </p>
                      )}
                      {job.payment_schedule && (
                        <p>
                          <span className="font-medium">Schedule:</span> {job.payment_schedule}
                        </p>
                      )}
                      {job.pay_day != null && (
                        <p>
                          <span className="font-medium">Pay Day:</span> {job.pay_day}
                        </p>
                      )}
                      {job.starting_date && (
                        <p>
                          <span className="font-medium">Start:</span>{' '}
                          {new Date(job.starting_date).toLocaleDateString()}
                        </p>
                      )}
                      {job.end_date && (
                        <p>
                          <span className="font-medium">End:</span>{' '}
                          {new Date(job.end_date).toLocaleDateString()}
                        </p>
                      )}
                      {job.notes && (
                        <p>
                          <span className="font-medium">Notes:</span> {job.notes}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <IonButton fill="clear" size="small" onClick={() => handleStartEdit(job)}>
                      <IonIcon icon={createOutline} />
                    </IonButton>
                    <IonButton fill="clear" size="small" color="danger" onClick={() => handleDeleteJob(job.id)}>
                      <IonIcon icon={trashOutline} />
                    </IonButton>
                  </div>
                </div>
                <div className="border-t border-[var(--ion-color-light)] pt-4 mt-4">
                  <WageHistory
                    jobId={job.id}
                    initialEntries={wageHistory[job.id] || []}
                    onUpdate={() => handleWageHistoryUpdate(job.id)}
                  />
                </div>
              </>
            )}
          </IonCardContent>
        </IonCard>
      ))}

      {jobs.length === 0 && !isAddingJob && (
        <IonCard>
          <IonCardContent className="ion-text-center ion-padding">
            <p className="text-[var(--ion-color-medium)]">No jobs yet.</p>
            <p className="mt-2 text-sm text-[var(--ion-color-medium-shade)]">
              Add a job to track income based on your payment schedule.
            </p>
          </IonCardContent>
        </IonCard>
      )}
    </div>
  )
}
