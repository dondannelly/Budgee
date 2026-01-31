import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { IncomeView } from '@/components/income/IncomeView'
import { AddIncomeButton } from '@/components/income/AddIncomeButton'
import { getDateRangeForView } from '@/lib/utils/date'
import type { ViewType } from '@/components/shared/ViewSelector'
import { PageTransition } from '@/components/layout/PageTransition'

interface IncomePageProps {
  searchParams: Promise<{ view?: string; date?: string }>
}

export default async function IncomePage({ searchParams }: IncomePageProps) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get view type and date from search params, default to current month
  const params = await searchParams
  const viewType = (params.view as ViewType) || 'month'
  const selectedDate = params.date ? new Date(params.date) : new Date()
  
  // Get user's week start day preference
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('week_start_day')
    .eq('id', user.id)
    .single()
  
  const weekStartDay = profile?.week_start_day || 0

  // Calculate date range based on view type
  const dateRange = getDateRangeForView(viewType, selectedDate, weekStartDay)
  const startDate = dateRange.start.toISOString().split('T')[0]
  const endDate = dateRange.end.toISOString().split('T')[0]

  // Fetch income entries for the selected period
  const { data: incomeEntries, error: incomeError } = await supabase
    .from('income_entries')
    .select('*')
    .eq('user_id', user.id)
    .gte('date', startDate)
    .lte('date', endDate)
    .order('date', { ascending: false })

  // Fetch jobs and accounts separately and join them
  let incomeEntriesWithJobs = incomeEntries || []
  if (incomeEntries && incomeEntries.length > 0) {
    const jobIds = incomeEntries
      .map((entry) => entry.job_id)
      .filter((id): id is string => id !== null)
    const accountIds = incomeEntries
      .map((entry) => entry.account_id)
      .filter((id): id is string => id !== null)
    
    const [jobsResult, accountsResult] = await Promise.all([
      jobIds.length > 0
        ? supabase.from('jobs').select('id, name, company').in('id', jobIds)
        : Promise.resolve({ data: [] }),
      accountIds.length > 0
        ? supabase.from('accounts').select('id, name').in('id', [...new Set(accountIds)])
        : Promise.resolve({ data: [] }),
    ])
    
    const jobsMap = new Map(jobsResult.data?.map((job) => [job.id, job]) || [])
    const accountsMap = new Map(accountsResult.data?.map((a) => [a.id, a]) || [])
    
    incomeEntriesWithJobs = incomeEntries.map((entry) => ({
      ...entry,
      jobs: entry.job_id ? jobsMap.get(entry.job_id) || null : null,
      accounts: entry.account_id ? accountsMap.get(entry.account_id) || null : null,
    }))
  }

  if (incomeError) {
    console.error('Error fetching income entries:', incomeError)
  }

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center justify-end">
          <AddIncomeButton />
        </div>
        <IncomeView 
          initialEntries={incomeEntriesWithJobs} 
          initialView={viewType}
          initialDate={selectedDate.toISOString().split('T')[0]}
        />
      </div>
    </PageTransition>
  )
}


