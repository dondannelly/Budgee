import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ExpenseView } from '@/components/expenses/ExpenseView'
import { AddExpenseButton } from '@/components/expenses/AddExpenseButton'
import { getDateRangeForView } from '@/lib/utils/date'
import type { ViewType } from '@/components/shared/ViewSelector'
import { PageTransition } from '@/components/layout/PageTransition'

interface ExpensesPageProps {
  searchParams: Promise<{ view?: string; date?: string }>
}

export default async function ExpensesPage({ searchParams }: ExpensesPageProps) {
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

  // Fetch expense entries for the selected period
  const { data: expenseEntries, error: expenseError } = await supabase
    .from('expense_entries')
    .select('*')
    .eq('user_id', user.id)
    .gte('date', startDate)
    .lte('date', endDate)
    .order('date', { ascending: false })

  if (expenseError) {
    console.error('Error fetching expense entries:', expenseError)
  }

  // Fetch categories and subcategories separately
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
  const accountIds = expenseEntries
    ?.map((e) => e.account_id)
    .filter((id): id is string => !!id) || []
  const uniqueAccountIds = [...new Set(accountIds)]
  const { data: accounts } = uniqueAccountIds.length > 0
    ? await supabase.from('accounts').select('id, name').in('id', uniqueAccountIds)
    : { data: [] }
  const accountsMap = new Map(accounts?.map((a) => [a.id, a]) || [])

  // Join the data
  const expenseEntriesWithCategories = expenseEntries?.map((entry) => ({
    ...entry,
    categories: categories?.find((c) => c.id === entry.category_id) || null,
    subcategories: entry.subcategory_id
      ? subcategories?.find((s) => s.id === entry.subcategory_id) || null
      : null,
    accounts: entry.account_id ? accountsMap.get(entry.account_id) || null : null,
  })) || []

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center justify-end">
          <AddExpenseButton />
        </div>
        <ExpenseView 
          initialEntries={expenseEntriesWithCategories} 
          initialView={viewType}
          initialDate={selectedDate.toISOString().split('T')[0]}
        />
      </div>
    </PageTransition>
  )
}

