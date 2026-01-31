'use client'

import { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { ExpenseList } from '@/components/expenses/ExpenseList'
import { ViewSelector, ViewType } from '@/components/shared/ViewSelector'
import { getDateRangeForView, formatDate } from '@/lib/utils/date'
import { formatCurrency } from '@/lib/utils/currency'

interface ExpenseEntry {
  id: string
  date: string
  amount: number
  category_id: string
  subcategory_id: string | null
  merchant: string | null
  payment_method: 'cash' | 'debit' | 'credit' | null
  notes: string | null
  period_type: 'weekly' | 'biweekly' | 'monthly'
  categories: { name: string; color: string } | null
  subcategories: { name: string } | null
  accounts?: { name: string } | null
}

interface ExpenseViewProps {
  initialEntries: ExpenseEntry[]
  initialView?: ViewType
  initialDate?: string
}

export function ExpenseView({ initialEntries, initialView = 'month', initialDate }: ExpenseViewProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const supabase = createClient()
  
  const [viewType, setViewType] = useState<ViewType>(initialView)
  const [selectedDate, setSelectedDate] = useState<Date>(
    initialDate ? new Date(initialDate) : new Date()
  )
  const [expenseEntries, setExpenseEntries] = useState<ExpenseEntry[]>(initialEntries)
  const [isLoading, setIsLoading] = useState(false)
  const [weekStartDay, setWeekStartDay] = useState(0)

  useEffect(() => {
    // Load user preferences for week start day
    const loadUserPreferences = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (user) {
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('week_start_day')
          .eq('id', user.id)
          .single()
        if (profile) {
          setWeekStartDay(profile.week_start_day)
        }
      }
    }
    loadUserPreferences()
  }, [supabase])

  useEffect(() => {
    const loadEntries = async () => {
      setIsLoading(true)
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (!user) return

        const dateRange = getDateRangeForView(viewType, selectedDate, weekStartDay)
        const startDate = dateRange.start.toISOString().split('T')[0]
        const endDate = dateRange.end.toISOString().split('T')[0]

        // Fetch expense entries
        const { data: entries, error: entriesError } = await supabase
          .from('expense_entries')
          .select('*')
          .eq('user_id', user.id)
          .gte('date', startDate)
          .lte('date', endDate)
          .order('date', { ascending: false })

        if (entriesError) throw entriesError

        // Fetch categories and subcategories
        const { data: categories } = await supabase
          .from('categories')
          .select('id, name, color')
          .eq('user_id', user.id)

        const { data: subcategories } = await supabase
          .from('subcategories')
          .select('id, name, category_id')
          .eq('user_id', user.id)

        const accountIds = entries
          ?.map((e: { account_id?: string | null }) => e.account_id)
          .filter((id: string | null | undefined): id is string => !!id) || []
        const uniqueAccountIds = [...new Set(accountIds)]
        const { data: accounts } = uniqueAccountIds.length > 0
          ? await supabase.from('accounts').select('id, name').in('id', uniqueAccountIds)
          : { data: [] }
        const accountsMap = new Map(accounts?.map((a) => [a.id, a]) || [])

        // Join the data
        const entriesWithCategories = entries?.map((entry: { account_id?: string | null }) => ({
          ...entry,
          categories: categories?.find((c) => c.id === entry.category_id) || null,
          subcategories: entry.subcategory_id
            ? subcategories?.find((s) => s.id === entry.subcategory_id) || null
            : null,
          accounts: entry.account_id ? accountsMap.get(entry.account_id) || null : null,
        })) || []

        setExpenseEntries(entriesWithCategories)
      } catch (error) {
        console.error('Error loading expense entries:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadEntries()
  }, [viewType, selectedDate, weekStartDay, supabase])

  const handleViewChange = (view: ViewType) => {
    setViewType(view)
    const params = new URLSearchParams(searchParams.toString())
    params.set('view', view)
    params.set('date', selectedDate.toISOString().split('T')[0])
    router.push(`/expenses?${params.toString()}`)
  }

  const handleDateChange = (date: Date) => {
    setSelectedDate(date)
    const params = new URLSearchParams(searchParams.toString())
    params.set('view', viewType)
    params.set('date', date.toISOString().split('T')[0])
    router.push(`/expenses?${params.toString()}`)
  }

  const getDateLabel = () => {
    const dateRange = getDateRangeForView(viewType, selectedDate, weekStartDay)
    switch (viewType) {
      case 'year':
        return selectedDate.getFullYear().toString()
      case 'month':
        return formatDate(selectedDate, 'MMMM yyyy')
      case 'week':
        return `${formatDate(dateRange.start, 'MMM d')} - ${formatDate(dateRange.end, 'MMM d, yyyy')}`
      case 'biweekly':
        return `${formatDate(dateRange.start, 'MMM d')} - ${formatDate(dateRange.end, 'MMM d, yyyy')}`
    }
  }

  const navigatePeriod = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate)
    switch (viewType) {
      case 'year':
        newDate.setFullYear(newDate.getFullYear() + (direction === 'next' ? 1 : -1))
        break
      case 'month':
        newDate.setMonth(newDate.getMonth() + (direction === 'next' ? 1 : -1))
        break
      case 'week':
        newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7))
        break
      case 'biweekly':
        newDate.setDate(newDate.getDate() + (direction === 'next' ? 14 : -14))
        break
    }
    handleDateChange(newDate)
  }

  const totalExpenses = expenseEntries.reduce((sum, entry) => sum + Number(entry.amount), 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Expenses</h1>
          <p className="mt-1 text-sm text-gray-500">{getDateLabel()}</p>
        </div>
        <div className="flex items-center gap-4">
          <ViewSelector viewType={viewType} onViewChange={handleViewChange} />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={() => navigatePeriod('prev')}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          ← Previous
        </button>
        <input
          type="date"
          value={selectedDate.toISOString().split('T')[0]}
          onChange={(e) => handleDateChange(new Date(e.target.value))}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={() => navigatePeriod('next')}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Next →
        </button>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-500">Total Expenses</span>
          <span className="text-2xl font-bold text-red-600">
            {formatCurrency(totalExpenses)}
          </span>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-gray-500">Loading...</div>
      ) : (
        <ExpenseList entries={expenseEntries} />
      )}
    </div>
  )
}

