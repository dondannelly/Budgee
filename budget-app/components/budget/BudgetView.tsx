'use client'

import { useState, useEffect, useRef } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { BudgetList, type BudgetEntry } from '@/components/budget/BudgetList'
import { BudgetFilter, type FilterType } from '@/components/budget/BudgetFilter'
import { BudgetCalendar } from '@/components/budget/BudgetCalendar'
import { ViewSelector, type ViewType } from '@/components/shared/ViewSelector'
import { getDateRangeForView, formatDate, formatDateForInput } from '@/lib/utils/date'
import { format } from 'date-fns'
import { formatCurrency } from '@/lib/utils/currency'
import { IonCard, IonCardContent, IonCardHeader, IonCardSubtitle, IonCardTitle, IonDatetime, IonDatetimeButton, IonModal, IonFooter, IonToolbar, IonButtons, IonButton } from '@ionic/react';
import { ClientOnly } from '@/components/ClientOnly'

import "@/app/budget.css";


interface IncomeEntry {
  id: string
  date: string
  amount: number
  source: string
  notes: string | null
  period_type: 'weekly' | 'biweekly' | 'monthly'
  jobs?: { id: string; name: string; company: string | null } | null
  accounts?: { name: string } | null
}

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

interface BudgetViewProps {
  initialIncomeEntries: IncomeEntry[]
  initialExpenseEntries: ExpenseEntry[]
  initialView?: ViewType
  initialDate?: string
}

/**
 * Unified budget view component
 * [UPDATED - Unified Budget - 2025-01-22]
 * Combines income and expense entries in a single view with filtering
 */
export function BudgetView({ 
  initialIncomeEntries, 
  initialExpenseEntries,
  initialView = 'month', 
  initialDate 
}: BudgetViewProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const supabase = createClient()
  
  const [viewType, setViewType] = useState<ViewType>(initialView)
  const [selectedDate, setSelectedDate] = useState<Date>(
    initialDate ? new Date(initialDate) : new Date()
  )
  const [filterType, setFilterType] = useState<FilterType>('all')
  const [incomeEntries, setIncomeEntries] = useState<IncomeEntry[]>(initialIncomeEntries)
  const [expenseEntries, setExpenseEntries] = useState<ExpenseEntry[]>(initialExpenseEntries)
  const [isLoading, setIsLoading] = useState(false)
  const [weekStartDay, setWeekStartDay] = useState(0)
  const [selectedDay, setSelectedDay] = useState<Date | null>(null)
  const datetimeModalRef = useRef<HTMLIonModalElement>(null)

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

        if (incomeResult.error) throw incomeResult.error
        if (expenseResult.error) throw expenseResult.error

        // Fetch jobs for income entries
        let incomeWithJobs = incomeResult.data || []
        if (incomeResult.data && incomeResult.data.length > 0) {
          const jobIds = incomeResult.data
            .map((entry: any) => entry.job_id)
            .filter((id: string | null): id is string => id !== null)
          
          if (jobIds.length > 0) {
            const { data: jobs } = await supabase
              .from('jobs')
              .select('id, name, company')
              .in('id', jobIds)
            
            const jobsMap = new Map(jobs?.map((job) => [job.id, job]) || [])
            incomeWithJobs = incomeResult.data.map((entry: any) => ({
              ...entry,
              jobs: entry.job_id ? jobsMap.get(entry.job_id) || null : null,
            }))
          }
        }

        // Fetch categories and subcategories for expense entries
        const { data: categories } = await supabase
          .from('categories')
          .select('id, name, color')
          .eq('user_id', user.id)

        const { data: subcategories } = await supabase
          .from('subcategories')
          .select('id, name, category_id')
          .eq('user_id', user.id)

        const expenseAccountIds = (expenseResult.data || [])
          .map((e: any) => e.account_id)
          .filter((id: string | null): id is string => !!id)
        const incomeAccountIds = (incomeResult.data || [])
          .map((e: any) => e.account_id)
          .filter((id: string | null): id is string => !!id)
        const allAccountIds = [...new Set([...expenseAccountIds, ...incomeAccountIds])]
        const { data: accounts } = allAccountIds.length > 0
          ? await supabase.from('accounts').select('id, name').in('id', allAccountIds)
          : { data: [] }
        const accountsMap = new Map(accounts?.map((a) => [a.id, a]) || [])

        const expensesWithCategories = (expenseResult.data || []).map((entry: any) => ({
          ...entry,
          categories: categories?.find((c) => c.id === entry.category_id) || null,
          subcategories: entry.subcategory_id
            ? subcategories?.find((s) => s.id === entry.subcategory_id) || null
            : null,
          accounts: entry.account_id ? accountsMap.get(entry.account_id) || null : null,
        }))

        const incomeWithAccounts = incomeWithJobs.map((entry: any) => ({
          ...entry,
          accounts: entry.account_id ? accountsMap.get(entry.account_id) || null : null,
        }))

        setIncomeEntries(incomeWithAccounts)
        setExpenseEntries(expensesWithCategories)
      } catch (error) {
        console.error('Error loading entries:', error)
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
    router.push(`/budget?${params.toString()}`)
  }

  const handleDateChange = (date: Date) => {
    setSelectedDate(date)
    // Clear selected day when navigating to different month
    setSelectedDay(null)
    const params = new URLSearchParams(searchParams.toString())
    params.set('view', viewType)
    params.set('date', date.toISOString().split('T')[0])
    router.push(`/budget?${params.toString()}`)
  }

  const handleDayClick = (date: Date) => {
    setSelectedDay(date)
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

  // Calculate totals
  const totalIncome = incomeEntries.reduce((sum, entry) => sum + Number(entry.amount), 0)
  const totalExpenses = expenseEntries.reduce((sum, entry) => sum + Number(entry.amount), 0)
  const net = totalIncome - totalExpenses

  // Combine and filter entries
  const combinedEntries: BudgetEntry[] = [
    ...incomeEntries.map((entry) => ({ ...entry, type: 'income' as const })),
    ...expenseEntries.map((entry) => ({ ...entry, type: 'expense' as const })),
  ]

  // Filter entries by filter type and selected day
  const filteredEntries = combinedEntries.filter((entry) => {
    // Filter by type
    if (filterType === 'income' && entry.type !== 'income') return false
    if (filterType === 'expenses' && entry.type !== 'expense') return false
    
    // Filter by selected day if a day is selected
    if (selectedDay) {
      // Parse entry date - entry.date is always a string in YYYY-MM-DD or ISO format
      let entryDateStr: string
      if (typeof entry.date === 'string') {
        // If already in YYYY-MM-DD format, use directly
        if (entry.date.match(/^\d{4}-\d{2}-\d{2}$/)) {
          entryDateStr = entry.date
        } else {
          // Parse ISO string and format
          const entryDate = new Date(entry.date)
          entryDateStr = formatDateForInput(entryDate)
        }
      } else {
        entryDateStr = formatDateForInput(entry.date)
      }
      
      const selectedDateStr = formatDateForInput(selectedDay)
      
      if (entryDateStr !== selectedDateStr) return false
    }
    
    return true
  })

  const handleDelete = (id: string, type: 'income' | 'expense') => {
    if (type === 'income') {
      setIncomeEntries((prev) => prev.filter((entry) => entry.id !== id))
    } else {
      setExpenseEntries((prev) => prev.filter((entry) => entry.id !== id))
    }
  }

  return (
    <div className="space-y-6">
      
       {/* Combined totals */}
      

      

      {/* <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <p className="mt-1 text-sm text-gray-500">{getDateLabel()}</p>
          </div>
        </div>
      </div> */}

      <div className="ion-display-flex ion-flex-row ion-align-items-center ion-justify-content-between gap-2">
        <ClientOnly>
          <IonDatetimeButton datetime="datetime" id="open-datetime-modal" suppressHydrationWarning />
          <IonModal ref={datetimeModalRef} trigger="open-datetime-modal" keepContentsMounted suppressHydrationWarning>
            <IonDatetime
              id="datetime"
              presentation="month-year"
              value={format(selectedDate, 'yyyy-MM')}
              formatOptions={{
                date: {
                  month: 'long',
                  year: 'numeric',
                },
              }}
              onIonChange={(e) => {
                const v = e.detail.value
                if (typeof v === 'string') {
                  const [y, m] = v.split('-').map(Number)
                  setSelectedDate(new Date(y, m - 1, 1))
                }
              }}
              suppressHydrationWarning
            />
            <IonFooter suppressHydrationWarning>
              <IonToolbar suppressHydrationWarning>
                <IonButtons slot="end" suppressHydrationWarning>
                  <IonButton strong onClick={() => datetimeModalRef.current?.dismiss()} suppressHydrationWarning>
                    Done
                  </IonButton>
                </IonButtons>
              </IonToolbar>
            </IonFooter>
          </IonModal>
        </ClientOnly>
      
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <ViewSelector viewType={viewType} onViewChange={handleViewChange} />
        </div>
      </div>

      </div>

      

      {/* Calendar view for month, list for other views */}
      {viewType === 'month' && !isLoading && (
        <BudgetCalendar
          month={selectedDate}
          entries={combinedEntries}
          weekStartDay={weekStartDay}
          selectedDay={selectedDay}
          onDayClick={handleDayClick}
        />
      )}

<ClientOnly>
        <div className="ion-display-flex ion-flex-row ion-align-items-stretch ion-align-content-stretch ion-justify-content-between gap-2">
          <IonCard color="success" className="ion-flex-grow-1" suppressHydrationWarning>
            <IonCardHeader className="p-2" suppressHydrationWarning>
              <IonCardTitle suppressHydrationWarning>Total Income</IonCardTitle>
            </IonCardHeader>
            <IonCardContent className="text-right" suppressHydrationWarning>{formatCurrency(totalIncome)}</IonCardContent>
          </IonCard>
          <IonCard color="danger" className="ion-flex-grow-1" suppressHydrationWarning>
            <IonCardHeader className="p-2" suppressHydrationWarning>
              <IonCardTitle suppressHydrationWarning>Total Expenses</IonCardTitle>
            </IonCardHeader>
            <IonCardContent className="text-right" suppressHydrationWarning>{formatCurrency(totalExpenses)}</IonCardContent>
          </IonCard>
          <IonCard color="light" className="ion-flex-grow-1" suppressHydrationWarning>
            <IonCardHeader className="p-2" suppressHydrationWarning>
              <IonCardTitle
                className={`text-left ${net >= 0 ? 'text-green-600' : 'text-red-600'}`}
                suppressHydrationWarning
              >
                Net
              </IonCardTitle>
            </IonCardHeader>
            <IonCardContent
              className={`text-right ${net >= 0 ? 'text-green-600' : 'text-red-600'}`}
              color={net >= 0 ? 'success' : 'danger'}
              suppressHydrationWarning
            >
              {formatCurrency(net)}
            </IonCardContent>
          </IonCard>
        </div>
      </ClientOnly>


      {/* Filter control */}
      <BudgetFilter filterType={filterType} onFilterChange={setFilterType} />


      {/* Unified list */}
      {isLoading ? (
        <div className="text-center py-12 text-muted">Loading...</div>
      ) : (
        <BudgetList 
          entries={filteredEntries} 
          filterType={filterType}
          onDelete={handleDelete}
        />
      )}
    </div>
  )
}



