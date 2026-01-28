'use client'

import { motion } from 'framer-motion'
import { buttonTap } from '@/lib/utils/animations'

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
export function BudgetFilter({ filterType, onFilterChange }: BudgetFilterProps) {
  const options: { value: FilterType; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'income', label: 'Income' },
    { value: 'expenses', label: 'Expenses' },
  ]

  return (
    <div className="flex gap-2 rounded-lg bg-gray-100 p-1">
      {options.map((option) => (
        <motion.button
          key={option.value}
          onClick={() => onFilterChange(option.value)}
          whileTap={buttonTap}
          className={`
            flex-1
            min-h-[44px]
            px-4 py-2
            rounded-md
            text-sm font-medium
            transition-colors
            ${filterType === option.value
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
            }
          `}
          aria-pressed={filterType === option.value}
        >
          {option.label}
        </motion.button>
      ))}
    </div>
  )
}



