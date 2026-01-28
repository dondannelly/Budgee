import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear, eachWeekOfInterval, eachMonthOfInterval, format, parseISO, addWeeks, subWeeks, addDays, subDays, isSameDay, isSameMonth } from 'date-fns'

export type PeriodType = 'weekly' | 'biweekly' | 'monthly'

/**
 * Get the start of a week based on week start day (0 = Sunday, 6 = Saturday)
 */
export function getWeekStart(date: Date, weekStartDay: number = 0): Date {
  return startOfWeek(date, { weekStartsOn: weekStartDay as 0 | 1 | 2 | 3 | 4 | 5 | 6 })
}

/**
 * Get the end of a week based on week start day
 */
export function getWeekEnd(date: Date, weekStartDay: number = 0): Date {
  return endOfWeek(date, { weekStartsOn: weekStartDay as 0 | 1 | 2 | 3 | 4 | 5 | 6 })
}

/**
 * Get the start of a month
 */
export function getMonthStart(date: Date): Date {
  return startOfMonth(date)
}

/**
 * Get the end of a month
 */
export function getMonthEnd(date: Date): Date {
  return endOfMonth(date)
}

/**
 * Get all weeks in a month
 */
export function getWeeksInMonth(date: Date, weekStartDay: number = 0): Date[] {
  const monthStart = getMonthStart(date)
  const monthEnd = getMonthEnd(date)
  return eachWeekOfInterval(
    { start: monthStart, end: monthEnd },
    { weekStartsOn: weekStartDay as 0 | 1 | 2 | 3 | 4 | 5 | 6 }
  )
}

/**
 * Get biweekly periods in a month
 * Biweekly periods are every 2 weeks starting from the first week of the month
 */
export function getBiweeklyPeriodsInMonth(date: Date, weekStartDay: number = 0): { start: Date; end: Date }[] {
  const monthStart = getMonthStart(date)
  const monthEnd = getMonthEnd(date)
  const weeks = eachWeekOfInterval(
    { start: monthStart, end: monthEnd },
    { weekStartsOn: weekStartDay as 0 | 1 | 2 | 3 | 4 | 5 | 6 }
  )
  
  const periods: { start: Date; end: Date }[] = []
  for (let i = 0; i < weeks.length; i += 2) {
    const start = weeks[i]
    const end = i + 1 < weeks.length 
      ? getWeekEnd(weeks[i + 1], weekStartDay)
      : getWeekEnd(weeks[i], weekStartDay)
    periods.push({ start, end })
  }
  
  return periods
}

/**
 * Format date for display
 */
export function formatDate(date: Date | string, formatStr: string = 'MMM d, yyyy'): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date
  return format(dateObj, formatStr)
}

/**
 * Format date for input fields (YYYY-MM-DD)
 */
export function formatDateForInput(date: Date | string): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date
  return format(dateObj, 'yyyy-MM-dd')
}

/**
 * Get current month/year
 */
export function getCurrentMonth(): { year: number; month: number } {
  const now = new Date()
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1
  }
}

/**
 * Parse month/year string to Date
 */
export function parseMonthYear(year: number, month: number): Date {
  return new Date(year, month - 1, 1)
}

/**
 * Get the start of a year
 */
export function getYearStart(date: Date): Date {
  return startOfYear(date)
}

/**
 * Get the end of a year
 */
export function getYearEnd(date: Date): Date {
  return endOfYear(date)
}

/**
 * Get all months in a year
 */
export function getMonthsInYear(year: number): Date[] {
  const yearStart = new Date(year, 0, 1)
  const yearEnd = new Date(year, 11, 31)
  return eachMonthOfInterval({ start: yearStart, end: yearEnd })
}

/**
 * Get date range for a view type
 */
export function getDateRangeForView(viewType: 'year' | 'month' | 'week' | 'biweekly', selectedDate: Date, weekStartDay: number = 0): { start: Date; end: Date } {
  switch (viewType) {
    case 'year':
      return {
        start: getYearStart(selectedDate),
        end: getYearEnd(selectedDate),
      }
    case 'month':
      return {
        start: getMonthStart(selectedDate),
        end: getMonthEnd(selectedDate),
      }
    case 'week':
      return {
        start: getWeekStart(selectedDate, weekStartDay),
        end: getWeekEnd(selectedDate, weekStartDay),
      }
    case 'biweekly': {
      const weekStart = getWeekStart(selectedDate, weekStartDay)
      const biweekEnd = addDays(weekStart, 13) // 14 days total (0-13)
      return {
        start: weekStart,
        end: biweekEnd,
      }
    }
  }
}

/**
 * Calendar day interface for calendar grid generation
 */
export interface CalendarDay {
  date: Date
  isCurrentMonth: boolean
  isToday: boolean
  dayOfWeek: number
}

/**
 * Get all days for a calendar month grid
 * Includes days from previous and next months to fill complete weeks
 * @param month - Date representing the month to display
 * @param weekStartDay - Week start day (0 = Sunday, 1 = Monday, etc.)
 * @returns Array of CalendarDay objects for the calendar grid
 */
export function getCalendarDays(month: Date, weekStartDay: number = 0): CalendarDay[] {
  const monthStart = getMonthStart(month)
  const monthEnd = getMonthEnd(month)
  const today = new Date()
  
  // Get the first day of the first week (may be in previous month)
  const firstWeekStart = getWeekStart(monthStart, weekStartDay)
  
  // Get the last day of the last week (may be in next month)
  const lastWeekEnd = getWeekEnd(monthEnd, weekStartDay)
  
  const days: CalendarDay[] = []
  let currentDate = new Date(firstWeekStart)
  
  // Generate all days from first week start to last week end
  while (currentDate <= lastWeekEnd) {
    const isCurrentMonth = isSameMonth(currentDate, month)
    const isToday = isSameDay(currentDate, today)
    const dayOfWeek = currentDate.getDay()
    
    days.push({
      date: new Date(currentDate),
      isCurrentMonth,
      isToday,
      dayOfWeek,
    })
    
    currentDate = addDays(currentDate, 1)
  }
  
  return days
}

