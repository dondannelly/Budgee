'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { MobileCurrencyInput } from '@/components/forms/MobileCurrencyInput'
import toast from 'react-hot-toast'
import { formatDateForInput } from '@/lib/utils/date'

/**
 * Income form content component (shared between mobile and desktop)
 * [UPDATED - Mobile-First - 2025-01-22]
 */
interface IncomeFormContentProps {
  onClose: () => void
  onSuccess: () => void
  entryId?: string
}

interface Job {
  id: string
  name: string
  company: string | null
}

export function IncomeFormContent({ onClose, onSuccess, entryId }: IncomeFormContentProps) {
  const [date, setDate] = useState(formatDateForInput(new Date()))
  const [amount, setAmount] = useState(0)
  const [source, setSource] = useState('')
  const [notes, setNotes] = useState('')
  const [periodType, setPeriodType] = useState<'weekly' | 'biweekly' | 'monthly'>('monthly')
  const [isOneTime, setIsOneTime] = useState(false)
  const [jobId, setJobId] = useState<string>('')
  const [jobs, setJobs] = useState<Job[]>([])
  const [accounts, setAccounts] = useState<Array<{ id: string; name: string; type: string }>>([])
  const [accountId, setAccountId] = useState('')
  const [isAddingJob, setIsAddingJob] = useState(false)
  const [newJobName, setNewJobName] = useState('')
  const [newJobCompany, setNewJobCompany] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    loadJobs()
    loadAccounts()
  }, [])

  const loadAccounts = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase
      .from('accounts')
      .select('id, name, type')
      .eq('user_id', user.id)
      .order('display_order')
    if (data) setAccounts(data)
  }

  useEffect(() => {
    if (entryId) {
      // TODO: Load existing entry data for editing
    }
  }, [entryId])

  const loadJobs = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return

    const { data } = await supabase
      .from('jobs')
      .select('id, name, company')
      .eq('user_id', user.id)
      .order('name')

    if (data) {
      setJobs(data)
    }
  }

  const handleAddJob = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        throw new Error('Not authenticated')
      }

      if (!newJobName.trim()) {
        throw new Error('Job name is required')
      }

      const { data, error } = await supabase
        .from('jobs')
        .insert({
          user_id: user.id,
          name: newJobName.trim(),
          company: newJobCompany.trim() || null,
        })
        .select()
        .single()

      if (error) throw error

      setJobs([...jobs, data])
      setJobId(data.id)
      setNewJobName('')
      setNewJobCompany('')
      setIsAddingJob(false)
      toast.success('Job added successfully!')
    } catch (error: any) {
      toast.error(error.message || 'Failed to add job')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        throw new Error('Not authenticated')
      }

      const { error } = await supabase.from('income_entries').insert({
        user_id: user.id,
        date,
        amount,
        source,
        notes: notes || null,
        period_type: periodType,
        is_one_time: isOneTime,
        job_id: jobId || null,
        account_id: accountId || null,
      })

      if (error) throw error

      toast.success('Income entry added successfully!')
      onSuccess()
    } catch (error: any) {
      toast.error(error.message || 'Failed to add income entry')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Input
        label="Date"
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        required
      />
      <MobileCurrencyInput
        label="Amount"
        value={amount}
        onChange={setAmount}
        required
      />
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Job (optional)
        </label>
        <div className="flex gap-2">
          <select
            value={jobId}
            onChange={(e) => setJobId(e.target.value)}
            className="flex min-h-[48px] h-12 flex-1 rounded-lg border-2 border-gray-300 bg-white px-4 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-500 transition-colors"
          >
            <option value="">None</option>
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.name}{job.company ? ` - ${job.company}` : ''}
              </option>
            ))}
          </select>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsAddingJob(true)}
            className="min-w-[100px]"
          >
            + Add Job
          </Button>
        </div>
      </div>
      {isAddingJob && (
        <div className="border border-gray-200 rounded-lg p-4 space-y-4 bg-gray-50">
          <h3 className="text-sm font-semibold text-gray-900">Add New Job</h3>
          <form onSubmit={handleAddJob} className="space-y-4">
            <Input
              label="Job Name"
              value={newJobName}
              onChange={(e) => setNewJobName(e.target.value)}
              placeholder="e.g., Software Engineer"
              required
            />
            <Input
              label="Company (optional)"
              value={newJobCompany}
              onChange={(e) => setNewJobCompany(e.target.value)}
              placeholder="e.g., Acme Corp"
            />
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsAddingJob(false)
                  setNewJobName('')
                  setNewJobCompany('')
                }}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" className="flex-1">
                Add Job
              </Button>
            </div>
          </form>
        </div>
      )}
      <Input
        label="Source"
        value={source}
        onChange={(e) => setSource(e.target.value)}
        placeholder="e.g., Salary, Freelance"
        required
      />
      {accounts.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Account (optional)
          </label>
          <select
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
            className="flex min-h-[48px] h-12 w-full rounded-lg border-2 border-gray-300 bg-white px-4 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-500 transition-colors"
          >
            <option value="">None</option>
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.name} ({acc.type})
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="flex items-center gap-3 min-h-[44px]">
        <input
          type="checkbox"
          id="isOneTime"
          checked={isOneTime}
          onChange={(e) => setIsOneTime(e.target.checked)}
          className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 min-w-[20px] min-h-[20px]"
        />
        <label htmlFor="isOneTime" className="text-sm font-medium text-gray-700">
          One-time income
        </label>
      </div>
      {!isOneTime && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Period Type
          </label>
          <select
            value={periodType}
            onChange={(e) => setPeriodType(e.target.value as 'weekly' | 'biweekly' | 'monthly')}
            className="flex min-h-[48px] h-12 w-full rounded-lg border-2 border-gray-300 bg-white px-4 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-500 transition-colors"
          >
            <option value="weekly">Weekly</option>
            <option value="biweekly">Biweekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </div>
      )}
      <Input
        label="Notes (optional)"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Additional notes..."
      />
      <div className="flex gap-3 pt-4">
        <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" className="flex-1" isLoading={isLoading}>
          Add Income
        </Button>
      </div>
    </form>
  )
}



