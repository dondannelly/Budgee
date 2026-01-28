'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { formatCurrency, parseCurrency } from '@/lib/utils/currency'
import { inputFocus } from '@/lib/utils/animations'
import { cn } from '@/lib/utils/cn'

/**
 * Mobile-optimized currency input component
 * [UPDATED - Mobile-First - 2025-01-22]
 * Touch-optimized with 56px height, proper inputMode, and formatted display
 */
interface MobileCurrencyInputProps {
  value: number
  onChange: (value: number) => void
  currency?: string
  label?: string
  error?: string
  placeholder?: string
  required?: boolean
  disabled?: boolean
}

export function MobileCurrencyInput({
  value,
  onChange,
  currency = 'USD',
  label,
  error,
  placeholder = '0.00',
  required = false,
  disabled = false,
}: MobileCurrencyInputProps) {
  const [displayValue, setDisplayValue] = useState('')
  const [isFocused, setIsFocused] = useState(false)

  // Update display value when external value changes
  useEffect(() => {
    if (!isFocused && value !== undefined && value !== null) {
      setDisplayValue(value.toString())
    }
  }, [value, isFocused])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value
    setDisplayValue(inputValue)
    
    // Parse the numeric value
    const numValue = parseFloat(inputValue) || 0
    onChange(numValue)
  }

  const handleBlur = () => {
    setIsFocused(false)
    // Format the value on blur
    if (value !== undefined && value !== null && !isNaN(value)) {
      setDisplayValue(value.toFixed(2))
    }
  }

  const handleFocus = () => {
    setIsFocused(true)
    // Show raw number when focused
    if (value !== undefined && value !== null && !isNaN(value)) {
      setDisplayValue(value.toString())
    }
  }

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <motion.div
        whileFocus={inputFocus}
        className="relative"
      >
        <input
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0"
          value={displayValue}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          className={cn(
            'w-full',
            'min-h-[56px] h-14',  // Mobile: 56px height for easy tapping
            'px-4',                // Mobile: 16px horizontal padding
            'text-lg',             // Mobile: Larger text for readability
            'border-2',
            'border-gray-300',
            'rounded-lg',
            'bg-white',
            'focus:outline-none',
            'focus:ring-2',
            'focus:ring-blue-500',
            'focus:ring-offset-2',
            'focus:border-blue-500',
            'disabled:cursor-not-allowed',
            'disabled:opacity-50',
            'transition-colors',
            error && 'border-red-500 focus:ring-red-500'
          )}
        />
        {!isFocused && value !== undefined && value !== null && !isNaN(value) && value > 0 && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-500 pointer-events-none">
            {formatCurrency(value, currency)}
          </div>
        )}
      </motion.div>
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  )
}

