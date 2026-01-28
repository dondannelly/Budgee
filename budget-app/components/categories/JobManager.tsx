'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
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
  const supabase = createClient()

  // Form state
  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [notes, setNotes] = useState('')
  const [wageAmount, setWageAmount] = useState('')
  const [paymentSchedule, setPaymentSchedule] = useState<'weekly' | 'biweekly' | 'monthly'>('monthly')
  const [payDay, setPayDay] = useState('')
  const [startingDate, setStartingDate] = useState('')
  const [endDate, setEndDate] = useState('')

  // Load wage history for all jobs on mount
  useEffect(() => {
    const loadWageHistory = async () => {
      if (jobs.length === 0) {
        // #region agent log
        fetch('http://127.0.0.1:7248/ingest/0861df5e-140e-468a-8f62-f2cd7250e175',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'components/categories/JobManager.tsx:loadWageHistory-skip',message:'Skipping wage history load - no jobs',data:{jobCount:0},timestamp:new Date().getTime(),sessionId:'debug-session',runId:'run1',hypothesisId:'J'})}).catch(()=>{});
        // #endregion
        return
      }

      const jobIds = jobs.map(j => j.id).filter(id => id) // Filter out any null/undefined IDs
      
      if (jobIds.length === 0) {
        // #region agent log
        fetch('http://127.0.0.1:7248/ingest/0861df5e-140e-468a-8f62-f2cd7250e175',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'components/categories/JobManager.tsx:loadWageHistory-skip',message:'Skipping wage history load - no valid job IDs',data:{jobCount:jobs.length,jobIds:jobs.map(j => j.id)},timestamp:new Date().getTime(),sessionId:'debug-session',runId:'run1',hypothesisId:'J'})}).catch(()=>{});
        // #endregion
        return
      }
      
      // #region agent log
      const queryStart = performance.now();
      fetch('http://127.0.0.1:7248/ingest/0861df5e-140e-468a-8f62-f2cd7250e175',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'components/categories/JobManager.tsx:loadWageHistory-start',message:'Loading wage history',data:{jobCount:jobs.length,jobIds},timestamp:new Date().getTime(),sessionId:'debug-session',runId:'run1',hypothesisId:'J'})}).catch(()=>{});
      // #endregion
      
      let data, error;
      try {
        const result = await supabase
          .from('job_wage_history')
          .select('*')
          .in('job_id', jobIds)
          .order('effective_date', { ascending: false })
        data = result.data;
        error = result.error;
      } catch (err) {
        // #region agent log
        const catchError = err instanceof Error ? { message: err.message, stack: err.stack, name: err.name } : { error: String(err) };
        fetch('http://127.0.0.1:7248/ingest/0861df5e-140e-468a-8f62-f2cd7250e175',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'components/categories/JobManager.tsx:loadWageHistory-catch',message:'Exception caught during wage history query',data:{catchError,jobIds},timestamp:new Date().getTime(),sessionId:'debug-session',runId:'run1',hypothesisId:'J'})}).catch(()=>{});
        // #endregion
        console.error('Exception loading wage history:', err)
        return
      }

      // #region agent log
      const queryEnd = performance.now();
      const queryDuration = queryEnd - queryStart;
      // #endregion

      if (error) {
        // #region agent log
        const errorDetails = {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code,
          errorString: String(error),
          errorJSON: JSON.stringify(error),
          errorKeys: Object.keys(error || {}),
        };
        fetch('http://127.0.0.1:7248/ingest/0861df5e-140e-468a-8f62-f2cd7250e175',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'components/categories/JobManager.tsx:loadWageHistory-error',message:'Error loading wage history',data:{error:errorDetails,queryDuration,jobIds},timestamp:new Date().getTime(),sessionId:'debug-session',runId:'run1',hypothesisId:'J'})}).catch(()=>{});
        // #endregion
        console.error('Error loading wage history:', error)
        console.error('Error details:', errorDetails)
        return
      }

      // #region agent log
      fetch('http://127.0.0.1:7248/ingest/0861df5e-140e-468a-8f62-f2cd7250e175',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'components/categories/JobManager.tsx:loadWageHistory-success',message:'Wage history loaded successfully',data:{entryCount:data?.length || 0,queryDuration},timestamp:new Date().getTime(),sessionId:'debug-session',runId:'run1',hypothesisId:'J'})}).catch(()=>{});
      // #endregion

      const historyMap: Record<string, WageHistoryEntry[]> = {}
      data?.forEach(entry => {
        if (!historyMap[entry.job_id]) {
          historyMap[entry.job_id] = []
        }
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

  const toggleJobExpansion = (jobId: string) => {
    setExpandedJobs((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(jobId)) {
        newSet.delete(jobId)
      } else {
        newSet.add(jobId)
      }
      return newSet
    })
  }

  const handleWageHistoryUpdate = async (jobId: string) => {
    // #region agent log
    const updateStart = performance.now();
    fetch('http://127.0.0.1:7248/ingest/0861df5e-140e-468a-8f62-f2cd7250e175',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'components/categories/JobManager.tsx:handleWageHistoryUpdate-start',message:'Updating wage history',data:{jobId},timestamp:new Date().getTime(),sessionId:'debug-session',runId:'run1',hypothesisId:'J'})}).catch(()=>{});
    // #endregion
    
    let data, error;
    try {
      const result = await supabase
        .from('job_wage_history')
        .select('*')
        .eq('job_id', jobId)
        .order('effective_date', { ascending: false })
      data = result.data;
      error = result.error;
    } catch (err) {
      // #region agent log
      const catchError = err instanceof Error ? { message: err.message, stack: err.stack, name: err.name } : { error: String(err) };
      fetch('http://127.0.0.1:7248/ingest/0861df5e-140e-468a-8f62-f2cd7250e175',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'components/categories/JobManager.tsx:handleWageHistoryUpdate-catch',message:'Exception caught during wage history update query',data:{catchError,jobId},timestamp:new Date().getTime(),sessionId:'debug-session',runId:'run1',hypothesisId:'J'})}).catch(()=>{});
      // #endregion
      console.error('Exception loading wage history:', err)
      return
    }

    if (error) {
      // #region agent log
      const errorDetails = {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code,
        errorString: String(error),
        errorJSON: JSON.stringify(error),
        errorKeys: Object.keys(error || {}),
      };
      const updateEnd = performance.now();
      fetch('http://127.0.0.1:7248/ingest/0861df5e-140e-468a-8f62-f2cd7250e175',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'components/categories/JobManager.tsx:handleWageHistoryUpdate-error',message:'Error loading wage history',data:{error:errorDetails,queryDuration:updateEnd-updateStart,jobId},timestamp:new Date().getTime(),sessionId:'debug-session',runId:'run1',hypothesisId:'J'})}).catch(()=>{});
      // #endregion
      console.error('Error loading wage history:', error)
      console.error('Error details:', errorDetails)
      return
    }

    setWageHistory((prev) => ({
      ...prev,
      [jobId]: data || [],
    }))
  }

  const handleAddJob = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        throw new Error('Not authenticated')
      }

      if (!name.trim()) {
        throw new Error('Job name is required')
      }

      // Validate dates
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

      setJobs([...jobs, data])
      toast.success('Job added successfully!')
      resetForm()
    } catch (error: any) {
      toast.error(error.message || 'Failed to add job')
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdateJob = async (jobId: string) => {
    setIsLoading(true)

    try {
      if (!name.trim()) {
        throw new Error('Job name is required')
      }

      // Validate dates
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

      setJobs(jobs.map((j) => (j.id === jobId ? data : j)))
      toast.success('Job updated successfully!')
      resetForm()
    } catch (error: any) {
      toast.error(error.message || 'Failed to update job')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteJob = async (jobId: string) => {
    if (!confirm('Are you sure you want to delete this job? This will not delete associated income entries.')) {
      return
    }

    setIsLoading(true)
    try {
      const { error } = await supabase.from('jobs').delete().eq('id', jobId)

      if (error) throw error

      setJobs(jobs.filter((j) => j.id !== jobId))
      toast.success('Job deleted successfully!')
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete job')
    } finally {
      setIsLoading(false)
    }
  }

  const handleStartEdit = (job: Job) => {
    setEditingJob(job.id)
    loadJobData(job)
    setIsAddingJob(false)
  }

  const getPayDayLabel = (schedule: string | null) => {
    if (!schedule) return 'Pay Day'
    if (schedule === 'monthly') return 'Day of Month (1-31)'
    return 'Day of Week (0=Sunday, 6=Saturday)'
  }

  const getPayDayPlaceholder = (schedule: string | null) => {
    if (!schedule) return ''
    if (schedule === 'monthly') return 'e.g., 1, 15, 31'
    return 'e.g., 0 (Sunday), 5 (Friday)'
  }

  const handleGenerateIncome = async () => {
    if (!confirm('This will generate income entries for the next 3 months based on your job payment schedules. Continue?')) {
      return
    }

    setIsLoading(true)
    try {
      const response = await fetch('/api/jobs/generate-income', {
        method: 'POST',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate income entries')
      }

      toast.success(`Generated ${data.generated} income entries!`)
      if (data.errors && data.errors.length > 0) {
        console.warn('Some errors occurred:', data.errors)
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to generate income entries')
    } finally {
      setIsLoading(false)
    }
  }

  const hasJobsWithSchedule = jobs.some(
    (job) =>
      job.payment_schedule &&
      job.wage_amount &&
      job.pay_day !== null &&
      job.starting_date
  )

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Jobs</h2>
          <p className="text-sm text-gray-500 mt-1">
            Manage your jobs and set up automatic income tracking
          </p>
        </div>
        <div className="flex gap-2">
          {hasJobsWithSchedule && (
            <Button
              variant="outline"
              onClick={handleGenerateIncome}
              isLoading={isLoading}
            >
              Generate Income Entries
            </Button>
          )}
          <Button
            onClick={() => {
              resetForm()
              setIsAddingJob(true)
            }}
          >
            Add Job
          </Button>
        </div>
      </div>

      {isAddingJob && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Job</h3>
          <form onSubmit={handleAddJob} className="space-y-4">
            <Input
              label="Job Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Software Engineer, Freelance Writer"
              required
            />
            <Input
              label="Company (optional)"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g., Acme Corp"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Wage/Salary Amount (optional)"
                type="number"
                step="0.01"
                value={wageAmount}
                onChange={(e) => setWageAmount(e.target.value)}
                placeholder="e.g., 5000.00"
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Schedule
                </label>
                <select
                  value={paymentSchedule}
                  onChange={(e) => setPaymentSchedule(e.target.value as 'weekly' | 'biweekly' | 'monthly')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="weekly">Weekly</option>
                  <option value="biweekly">Biweekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label={getPayDayLabel(paymentSchedule)}
                type="number"
                value={payDay}
                onChange={(e) => setPayDay(e.target.value)}
                placeholder={getPayDayPlaceholder(paymentSchedule)}
                min={paymentSchedule === 'monthly' ? 1 : 0}
                max={paymentSchedule === 'monthly' ? 31 : 6}
              />
              <Input
                label="Starting Date (optional)"
                type="date"
                value={startingDate}
                onChange={(e) => setStartingDate(e.target.value)}
              />
              <Input
                label="End Date (optional)"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={startingDate || undefined}
              />
            </div>
            <Input
              label="Notes (optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Additional notes about this job"
            />
            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={resetForm}
              >
                Cancel
              </Button>
              <Button type="submit" className="flex-1" isLoading={isLoading}>
                Create Job
              </Button>
            </div>
          </form>
        </Card>
      )}

      {jobs.map((job) => (
        <Card key={job.id} className="p-6">
          {editingJob === job.id ? (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Edit Job</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  handleUpdateJob(job.id)
                }}
                className="space-y-4"
              >
                <Input
                  label="Job Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <Input
                  label="Company (optional)"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Wage/Salary Amount (optional)"
                    type="number"
                    step="0.01"
                    value={wageAmount}
                    onChange={(e) => setWageAmount(e.target.value)}
                  />
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Payment Schedule
                    </label>
                    <select
                      value={paymentSchedule}
                      onChange={(e) => setPaymentSchedule(e.target.value as 'weekly' | 'biweekly' | 'monthly')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="weekly">Weekly</option>
                      <option value="biweekly">Biweekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label={getPayDayLabel(paymentSchedule)}
                    type="number"
                    value={payDay}
                    onChange={(e) => setPayDay(e.target.value)}
                    min={paymentSchedule === 'monthly' ? 1 : 0}
                    max={paymentSchedule === 'monthly' ? 31 : 6}
                  />
                  <Input
                    label="Starting Date (optional)"
                    type="date"
                    value={startingDate}
                    onChange={(e) => setStartingDate(e.target.value)}
                  />
                  <Input
                    label="End Date (optional)"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    min={startingDate || undefined}
                  />
                </div>
                <Input
                  label="Notes (optional)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
                <div className="flex gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={resetForm}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1" isLoading={isLoading}>
                    Update Job
                  </Button>
                </div>
              </form>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">{job.name}</h3>
                  {job.company && (
                    <p className="text-sm text-gray-500 mt-1">{job.company}</p>
                  )}
                  <div className="mt-2 space-y-1">
                    {job.wage_amount && (
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Amount:</span> ${job.wage_amount.toFixed(2)}
                      </p>
                    )}
                    {job.payment_schedule && (
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Schedule:</span> {job.payment_schedule}
                      </p>
                    )}
                    {job.pay_day !== null && (
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Pay Day:</span> {job.pay_day}
                      </p>
                    )}
                    {job.starting_date && (
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Starting Date:</span> {new Date(job.starting_date).toLocaleDateString()}
                      </p>
                    )}
                    {job.end_date && (
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">End Date:</span> {new Date(job.end_date).toLocaleDateString()}
                      </p>
                    )}
                    {job.notes && (
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Notes:</span> {job.notes}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleStartEdit(job)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDeleteJob(job.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>

              {/* Wage History Section */}
              <div className="border-t border-gray-200 pt-4 mt-4">
                <WageHistory
                  jobId={job.id}
                  initialEntries={wageHistory[job.id] || []}
                  onUpdate={() => handleWageHistoryUpdate(job.id)}
                />
              </div>
            </div>
          )}
        </Card>
      ))}

      {jobs.length === 0 && !isAddingJob && (
        <Card>
          <div className="text-center py-12">
            <p className="text-gray-500">No jobs yet.</p>
            <p className="mt-2 text-sm text-gray-400">
              Add a job to automatically track income based on your payment schedule.
            </p>
          </div>
        </Card>
      )}
    </div>
  )
}

