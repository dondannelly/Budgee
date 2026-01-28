'use client'

import { useMemo, useEffect } from 'react'
import { IonButton, IonLabel } from '@ionic/react'
import { getCalendarDays, formatDate, type CalendarDay } from '@/lib/utils/date'
import { formatCurrency } from '@/lib/utils/currency'
import { Card } from '@/components/ui/Card'
import { ClientOnly } from '@/components/ClientOnly'
import type { BudgetEntry } from './BudgetList'

interface BudgetCalendarProps {
  month: Date
  entries: BudgetEntry[]
  weekStartDay: number
  selectedDay: Date | null
  onDayClick: (date: Date) => void
}

interface DayEntries {
  incomeCount: number
  expenseCount: number
  incomeTotal: number
  expenseTotal: number
}

/**
 * Calendar month view component
 * [UPDATED - Calendar Month View - 2025-01-22]
 * Displays budget entries in a traditional calendar grid format
 */
export function BudgetCalendar({
  month,
  entries,
  weekStartDay,
  selectedDay,
  onDayClick,
}: BudgetCalendarProps) {
  // Generate calendar days
  const calendarDays = useMemo(() => {
    return getCalendarDays(month, weekStartDay)
  }, [month, weekStartDay])

  // Group entries by date
  const entriesByDate = useMemo(() => {
    const grouped = new Map<string, DayEntries>()
    
    entries.forEach((entry) => {
      // Extract date key - entry.date is a string from Supabase DATE type (YYYY-MM-DD format)
      let dateKey: string
      
      if (typeof entry.date === 'string') {
        // Supabase DATE type returns YYYY-MM-DD format, but might have time component
        // Extract just the date part (before 'T' or space)
        const datePart = entry.date.split('T')[0].split(' ')[0]
        if (datePart.match(/^\d{4}-\d{2}-\d{2}$/)) {
          dateKey = datePart
        } else {
          // Fallback: try parsing as Date
          const entryDate = new Date(entry.date)
          if (!isNaN(entryDate.getTime())) {
            dateKey = formatDate(entryDate, 'yyyy-MM-dd')
          } else {
            return // Skip invalid dates
          }
        }
      } else {
        dateKey = formatDate(entry.date, 'yyyy-MM-dd')
      }
      
      const existing = grouped.get(dateKey) || {
        incomeCount: 0,
        expenseCount: 0,
        incomeTotal: 0,
        expenseTotal: 0,
      }
      
      if (entry.type === 'income') {
        existing.incomeCount++
        existing.incomeTotal += Number(entry.amount)
      } else {
        existing.expenseCount++
        existing.expenseTotal += Number(entry.amount)
      }
      
      grouped.set(dateKey, existing)
    })
    
    return grouped
  }, [entries])

  // Get weekday labels based on week start day
  const weekdayLabels = useMemo(() => {
    const labels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    if (weekStartDay === 1) {
      // Monday start: move Sunday to end
      return [...labels.slice(1), labels[0]]
    }
    return labels
  }, [weekStartDay])

  // Check if a date is selected
  const isSelected = (date: Date): boolean => {
    if (!selectedDay) return false
    return (
      date.getDate() === selectedDay.getDate() &&
      date.getMonth() === selectedDay.getMonth() &&
      date.getFullYear() === selectedDay.getFullYear()
    )
  }

  // Get entries for a specific date
  const getDayEntries = (date: Date): DayEntries => {
    const dateKey = formatDate(date, 'yyyy-MM-dd')
    return entriesByDate.get(dateKey) || {
      incomeCount: 0,
      expenseCount: 0,
      incomeTotal: 0,
      expenseTotal: 0,
    }
  }

  // Group days into weeks (7 days per week)
  const weeks = useMemo(() => {
    const weekGroups: CalendarDay[][] = []
    for (let i = 0; i < calendarDays.length; i += 7) {
      weekGroups.push(calendarDays.slice(i, i + 7))
    }
    return weekGroups
  }, [calendarDays])

  // #region agent log
  useEffect(() => {
    const logGridLayout = () => {
      const grid = document.querySelector('.calendar-grid-container')
      const firstRow = document.querySelector('.calendar-week-row')
      const cols = document.querySelectorAll('.calendar-day-col')
      
      if (grid && firstRow && cols.length > 0) {
        const gridRect = grid.getBoundingClientRect()
        const rowRect = firstRow.getBoundingClientRect()
        const firstCol = cols[0] as HTMLElement
        const colRect = firstCol?.getBoundingClientRect()
        const colStyles = firstCol ? window.getComputedStyle(firstCol) : null
        
        fetch('http://127.0.0.1:7248/ingest/0861df5e-140e-468a-8f62-f2cd7250e175',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'BudgetCalendar.tsx:grid-layout-post-fix',message:'Grid layout measurements after CSS Grid fix',data:{gridWidth:gridRect.width,rowWidth:rowRect.width,colCount:cols.length,firstColWidth:colRect?.width,firstColDisplay:colStyles?.display,firstColGridColumn:colStyles?.gridColumn,firstColWidthPercent:colRect ? (colRect.width / rowRect.width * 100).toFixed(2) + '%' : null},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'A'})}).catch(()=>{});
      }
    }
    
    // Log after render
    setTimeout(logGridLayout, 100)
    
    // Also log on window resize
    window.addEventListener('resize', logGridLayout)
    return () => window.removeEventListener('resize', logGridLayout)
  }, [weeks, weekdayLabels])
  // #endregion

  return (
    
      <ClientOnly>
        {/* STYLING AREA 1: Main Grid Container */}
        {/* Using CSS Grid for 7 equal columns instead of Ionic's flex grid */}
        <div className="calendar-grid-container border border-gray-300 p-0 sm:p-0">
          {/* STYLING AREA 2: Weekday Headers Row */}
          {/* Customize header border, padding, spacing */}
          <div className="calendar-week-row border-b border-gray-200 pb-0 mb-0" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0px' }}>
            {weekdayLabels.map((label) => (
              <div 
                key={label} 
                className="calendar-day-col ion-text-center"
              >
                {/* STYLING AREA 3: Weekday Label */}
                {/* Customize font size, weight, color, text transform */}
                <IonLabel className="text-xs font-semibold text-gray-600 uppercase">
                  {label}
                </IonLabel>
              </div>
            ))}
          </div>

          {/* STYLING AREA 4: Calendar Weeks */}
          {/* Customize spacing between weeks */}
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="calendar-week-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '1px', marginBottom: '1px' }}>
              {week.map((day, dayIndex) => {
                const dayEntries = getDayEntries(day.date)
                const isDaySelected = isSelected(day.date)

                return (
                  <div 
                    key={`${weekIndex}-${dayIndex}`} 
                    className="calendar-day-col ion-align-self-end"
                    style={{border: 'solid 1px red'}}
                  >
                    <CalendarDayCell
                      day={day}
                      entries={dayEntries}
                      isSelected={isDaySelected}
                      onClick={() => onDayClick(day.date)}
                    />
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </ClientOnly>
    
  )
}

/**
 * Individual calendar day cell component
 */
interface CalendarDayCellProps {
  day: CalendarDay
  entries: DayEntries
  isSelected: boolean
  onClick: () => void
}

function CalendarDayCell({
  day,
  entries,
  isSelected,
  onClick,
}: CalendarDayCellProps) {
  const dayNumber = day.date.getDate()
  
  // STYLING AREA 5: Day Cell State Classes
  // Customize colors for: selected day, today, normal days, other month days
  const stateClasses = day.isCurrentMonth
    ? isSelected
      ? 'bg-blue-100 border-2 border-blue-500 text-blue-600' // Selected day
      : day.isToday
      ? 'bg-gray-300 text-green-600' // Today
      : 'bg-primary border border-gray-300 text-gray-700 hover:bg-gray-50'  // Normal day
    : 'bg-gray-50 border border-gray-100 text-gray-500' // Other month

    return (
        <IonButton
          fill="clear"
          expand="block"
          className={`
            w-full
            aspect-square
            min-h-[44px]
            sm:min-h-[56px]
            max-w-full
            ion-display-flex
            ion-flex-column
            ion-align-items-stretch
            ion-justify-content-stretch
            transition-colors
            text-xs
            sm:text-sm
            font-medium
            relative
            p-0
            m-0
            ${stateClasses}
          `}
          style={{ width: '100%', maxWidth: '100%' }}
          onClick={onClick}
          disabled={!day.isCurrentMonth}
        >
          {/* Day number - positioned at top left */}
          <div 
            className="absolute top-1 left-1 text-xs sm:text-sm font-medium z-10"
            style={{ 
              top: '4px', 
              left: '4px' 
            }}
          >
            {dayNumber}
          </div>
          
          {/* Entry indicators - positioned at bottom center */}
          {day.isCurrentMonth && (entries.incomeCount > 0 || entries.expenseCount > 0) && (
            <div 
              className="absolute bottom-1 left-1/2 transform -translate-x-1/2 flex items-center justify-center gap-1 z-20"
              style={{ 
                bottom: '4px',
                left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                pointerEvents: 'none'
              }}
            >
              {entries.incomeCount > 0 && (
                <span
                  style={{ 
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    backgroundColor: '#22c55e',
                    display: 'inline-block',
                    flexShrink: 0,
                    boxShadow: '0 1px 2px rgba(0,0,0,0.2)'
                  }}
                  title={`${entries.incomeCount} income: ${formatCurrency(entries.incomeTotal)}`}
                  aria-label={`${entries.incomeCount} income entries`}
                />
              )}
              {entries.expenseCount > 0 && (
                <span
                  style={{ 
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    backgroundColor: '#ef4444',
                    display: 'inline-block',
                    flexShrink: 0,
                    boxShadow: '0 1px 2px rgba(0,0,0,0.2)'
                  }}
                  title={`${entries.expenseCount} expenses: ${formatCurrency(entries.expenseTotal)}`}
                  aria-label={`${entries.expenseCount} expense entries`}
                />
              )}
            </div>
          )}
        </IonButton>
      )
}

