'use client'

import { IonChip } from '@ionic/react'
import { ClientOnly } from '@/components/ClientOnly'

export type FilterType = 'all' | 'income' | 'expenses'

interface BudgetFilterProps {
  filterType: FilterType
  onFilterChange: (filter: FilterType) => void
}

/**
 * Mobile-first filter control for budget page
 * [UPDATED - Unified Budget - 2025-01-22]
 * Segmented control pattern with touch-friendly targets
 */
const CHIP_COLORS: Record<FilterType, { selected: string; unselected: string }> = {
  all: { selected: 'bg-white text-slate-600 shadow-sm', unselected: 'text-gray-600 hover:text-slate-600' },
  income: { selected: 'bg-white text-emerald-600 shadow-sm', unselected: 'bg-success text-gray-600 hover:text-emerald-600' },
  expenses: { selected: 'bg-primary text-amber-600 shadow-sm', unselected: 'bg-danger text-gray-600 hover:text-amber-600' },
}

export function BudgetFilter({ filterType, onFilterChange }: BudgetFilterProps) {
  const options: { value: FilterType; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'income', label: 'Income' },
    { value: 'expenses', label: 'Expenses' },
  ]

  return (
    <div>
      <ClientOnly>
        {options.map((option) => {
          const colors = CHIP_COLORS[option.value]
          const isSelected = filterType === option.value
          return (
            <IonChip
              key={option.value}
              onClick={() => onFilterChange(option.value)}
              className={isSelected ? colors.selected : colors.unselected}
              aria-pressed={isSelected}
              suppressHydrationWarning
            >
              {option.label}
            </IonChip>
          )
        })}
      </ClientOnly>
    </div>


    
    
  )
}



