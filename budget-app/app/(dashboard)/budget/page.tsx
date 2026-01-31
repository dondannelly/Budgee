import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { BudgetView } from '@/components/budget/BudgetView'
import { AddIncomeButton } from '@/components/income/AddIncomeButton'
import { AddExpenseButton } from '@/components/expenses/AddExpenseButton'
import { getDateRangeForView } from '@/lib/utils/date'
import type { ViewType } from '@/components/shared/ViewSelector'
import { PageTransition } from '@/components/layout/PageTransition'

interface BudgetPageProps {
  searchParams: Promise<{ view?: string; date?: string }>
}

export default async function BudgetPage({ searchParams }: BudgetPageProps) {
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

  // Fetch both income and expense entries in parallel
  const [incomeResult, expenseResult] = await Promise.all([
    supabase
      .from('income_entries')
      .select('*')
      .eq('user_id', user.id)
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: false }),
    supabase
      .from('expense_entries')
      .select('*')
      .eq('user_id', user.id)
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: false }),
  ])

  if (incomeResult.error) {
    console.error('Error fetching income entries:', incomeResult.error)
  }

  if (expenseResult.error) {
    console.error('Error fetching expense entries:', expenseResult.error)
  }

  // Fetch jobs separately and join them with income entries
  let incomeEntriesWithJobs = incomeResult.data || []
  if (incomeResult.data && incomeResult.data.length > 0) {
    const jobIds = incomeResult.data
      .map((entry) => entry.job_id)
      .filter((id): id is string => id !== null)
    
    if (jobIds.length > 0) {
      const { data: jobs } = await supabase
        .from('jobs')
        .select('id, name, company')
        .in('id', jobIds)
      
      const jobsMap = new Map(jobs?.map((job) => [job.id, job]) || [])
      incomeEntriesWithJobs = incomeResult.data.map((entry) => ({
        ...entry,
        jobs: entry.job_id ? jobsMap.get(entry.job_id) || null : null,
      }))
    }
  }

  // Fetch categories and subcategories separately and join them with expense entries
  const { data: categories, error: categoriesError } = await supabase
    .from('categories')
    .select('id, name, color')
    .eq('user_id', user.id)

  if (categoriesError) {
    console.error('Error fetching categories:', categoriesError)
  }

  const { data: subcategories, error: subcategoriesError } = await supabase
    .from('subcategories')
    .select('id, name, category_id')
    .eq('user_id', user.id)

  if (subcategoriesError) {
    console.error('Error fetching subcategories:', subcategoriesError)
  }

  // Fetch accounts for entries with account_id
  const allAccountIds = [
    ...(expenseResult.data || []).map((e) => e.account_id).filter((id): id is string => !!id),
    ...(incomeResult.data || []).map((e) => e.account_id).filter((id): id is string => !!id),
  ]
  const uniqueAccountIds = [...new Set(allAccountIds)]
  const { data: accounts } = uniqueAccountIds.length > 0
    ? await supabase.from('accounts').select('id, name').in('id', uniqueAccountIds)
    : { data: [] }
  const accountsMap = new Map(accounts?.map((a) => [a.id, a]) || [])

  // Join the data
  const expenseEntriesWithCategories = (expenseResult.data || []).map((entry) => ({
    ...entry,
    categories: categories?.find((c) => c.id === entry.category_id) || null,
    subcategories: entry.subcategory_id
      ? subcategories?.find((s) => s.id === entry.subcategory_id) || null
      : null,
    accounts: entry.account_id ? accountsMap.get(entry.account_id) || null : null,
  }))

  const incomeEntriesWithAccounts = incomeEntriesWithJobs.map((entry) => ({
    ...entry,
    accounts: entry.account_id ? accountsMap.get(entry.account_id) || null : null,
  }))

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center justify-end gap-2">
          <AddIncomeButton />
        </div>
        <BudgetView 
          initialIncomeEntries={incomeEntriesWithAccounts} 
          initialExpenseEntries={expenseEntriesWithCategories}
          initialView={viewType}
          initialDate={selectedDate.toISOString().split('T')[0]}
        />
      </div>
    </PageTransition>
  )
}



