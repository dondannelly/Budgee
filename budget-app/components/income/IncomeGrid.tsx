'use client'

import { formatDate } from '@/lib/utils/date'
import { formatCurrency } from '@/lib/utils/currency'
import { Card } from '@/components/ui/Card'
import { getWeeksInMonth, getMonthsInYear, getWeekStart, getWeekEnd, getMonthStart, getMonthEnd } from '@/lib/utils/date'
import { addDays, format, parseISO, isSameDay } from 'date-fns'

interface Job {
  id: string
  name: string
  company: string | null
}

interface IncomeEntry {
  id: string
  date: string
  amount: number
  source: string
  notes: string | null
  period_type: 'weekly' | 'biweekly' | 'monthly'
  jobs?: Job | null
  accounts?: { name: string } | null
}

interface IncomeGridProps {
  entries: IncomeEntry[]
  viewType: 'year' | 'month' | 'week' | 'biweekly'
  selectedDate: Date
  weekStartDay: number
}

interface Column {
  id: string
  label: string
  startDate: Date
  endDate: Date
  entries: IncomeEntry[]
  total: number
}

export function IncomeGrid({ entries, viewType, selectedDate, weekStartDay }: IncomeGridProps) {
  const getColumns = (): Column[] => {
    switch (viewType) {
      case 'year':
        return getYearColumns(selectedDate, entries)
      case 'month':
        return getMonthColumns(selectedDate, entries, weekStartDay)
      case 'week':
        return getWeekColumns(selectedDate, entries, weekStartDay)
      case 'biweekly':
        return getBiweeklyColumns(selectedDate, entries, weekStartDay)
    }
  }

  const columns = getColumns()
  const grandTotal = entries.reduce((sum, entry) => sum + Number(entry.amount), 0)

  if (columns.length === 0) {
    return (
      <Card>
        <div className="text-center py-12">
          <p className="text-gray-500">No income entries for this period.</p>
        </div>
      </Card>
    )
  }

  return (
    <div className="overflow-x-auto">
      <Card>
        <div className="min-w-full">
          <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(200px, 1fr))` }}>
            {columns.map((column) => (
              <div key={column.id} className="border-r border-gray-200 last:border-r-0">
                <div className="sticky top-0 bg-white border-b border-gray-200 p-3">
                  <h3 className="font-semibold text-gray-900 text-sm">{column.label}</h3>
                  <p className="text-xs text-gray-500 mt-1">
                    {formatDate(column.startDate, 'MMM d')} - {formatDate(column.endDate, 'MMM d')}
                  </p>
                  <p className="text-lg font-bold text-green-600 mt-2">
                    {formatCurrency(column.total)}
                  </p>
                </div>
                <div className="p-3 space-y-2 max-h-[600px] overflow-y-auto">
                  {column.entries.length === 0 ? (
                    <p className="text-sm text-gray-400 text-center py-4">No entries</p>
                  ) : (
                    column.entries.map((entry) => (
                      <div
                        key={entry.id}
                        className="rounded-lg border border-gray-200 bg-gray-50 p-3 hover:bg-gray-100"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm text-gray-900 truncate">
                              {entry.source}
                            </p>
                            {entry.jobs && (
                              <p className="text-xs text-gray-500 truncate">
                                {entry.jobs.name}
                                {entry.jobs.company && ` - ${entry.jobs.company}`}
                              </p>
                            )}
                            <p className="text-xs text-gray-500 mt-1">
                              {formatDate(entry.date, 'MMM d')}
                              {entry.accounts && ` • ${entry.accounts.name}`}
                            </p>
                            {entry.notes && (
                              <p className="text-xs text-gray-600 mt-1 truncate" title={entry.notes}>
                                {entry.notes}
                              </p>
                            )}
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="text-sm font-semibold text-green-600">
                              {formatCurrency(Number(entry.amount))}
                            </p>
                            <p className="text-xs text-gray-500 capitalize">{entry.period_type}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="border-t border-gray-200 bg-gray-50 p-4">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-gray-900">Grand Total</span>
              <span className="text-xl font-bold text-green-600">
                {formatCurrency(grandTotal)}
              </span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}

function getYearColumns(selectedDate: Date, entries: IncomeEntry[]): Column[] {
  const year = selectedDate.getFullYear()
  const months = getMonthsInYear(year)
  
  return months.map((monthStart) => {
    const monthEnd = getMonthEnd(monthStart)
    const monthEntries = entries.filter((entry) => {
      const entryDate = parseISO(entry.date)
      return entryDate >= monthStart && entryDate <= monthEnd
    })
    
    const total = monthEntries.reduce((sum, entry) => sum + Number(entry.amount), 0)
    
    return {
      id: `month-${monthStart.getMonth()}`,
      label: format(monthStart, 'MMMM'),
      startDate: monthStart,
      endDate: monthEnd,
      entries: monthEntries.sort((a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime()),
      total,
    }
  })
}

function getMonthColumns(selectedDate: Date, entries: IncomeEntry[], weekStartDay: number): Column[] {
  const monthStart = getMonthStart(selectedDate)
  const monthEnd = getMonthEnd(selectedDate)
  const weeks = getWeeksInMonth(selectedDate, weekStartDay)
  
  return weeks.map((weekStart) => {
    const weekEnd = getWeekEnd(weekStart, weekStartDay)
    // Clamp to month boundaries
    const columnStart = weekStart < monthStart ? monthStart : weekStart
    const columnEnd = weekEnd > monthEnd ? monthEnd : weekEnd
    
    const weekEntries = entries.filter((entry) => {
      const entryDate = parseISO(entry.date)
      return entryDate >= columnStart && entryDate <= columnEnd
    })
    
    const total = weekEntries.reduce((sum, entry) => sum + Number(entry.amount), 0)
    
    return {
      id: `week-${weekStart.getTime()}`,
      label: `Week ${format(weekStart, 'w')}`,
      startDate: columnStart,
      endDate: columnEnd,
      entries: weekEntries.sort((a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime()),
      total,
    }
  })
}

function getWeekColumns(selectedDate: Date, entries: IncomeEntry[], weekStartDay: number): Column[] {
  const weekStart = getWeekStart(selectedDate, weekStartDay)
  const weekEnd = getWeekEnd(selectedDate, weekStartDay)
  
  const columns: Column[] = []
  let currentDate = new Date(weekStart)
  
  while (currentDate <= weekEnd) {
    const dayEntries = entries.filter((entry) => {
      const entryDate = parseISO(entry.date)
      return isSameDay(entryDate, currentDate)
    })
    
    const total = dayEntries.reduce((sum, entry) => sum + Number(entry.amount), 0)
    
    columns.push({
      id: `day-${currentDate.getTime()}`,
      label: format(currentDate, 'EEE'),
      startDate: new Date(currentDate),
      endDate: new Date(currentDate),
      entries: dayEntries.sort((a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime()),
      total,
    })
    
    currentDate = addDays(currentDate, 1)
  }
  
  return columns
}

function getBiweeklyColumns(selectedDate: Date, entries: IncomeEntry[], weekStartDay: number): Column[] {
  const weekStart = getWeekStart(selectedDate, weekStartDay)
  const biweekEnd = addDays(weekStart, 13) // 14 days total (0-13)
  
  const columns: Column[] = []
  let currentDate = new Date(weekStart)
  
  while (currentDate <= biweekEnd) {
    const dayEntries = entries.filter((entry) => {
      const entryDate = parseISO(entry.date)
      return isSameDay(entryDate, currentDate)
    })
    
    const total = dayEntries.reduce((sum, entry) => sum + Number(entry.amount), 0)
    
    columns.push({
      id: `day-${currentDate.getTime()}`,
      label: format(currentDate, 'MMM d'),
      startDate: new Date(currentDate),
      endDate: new Date(currentDate),
      entries: dayEntries.sort((a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime()),
      total,
    })
    
    currentDate = addDays(currentDate, 1)
  }
  
  return columns
}

