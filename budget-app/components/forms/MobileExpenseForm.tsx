'use client'

import { MobileSheet } from '@/components/ui/MobileSheet'
import { ExpenseFormContent } from './ExpenseFormContent'

/**
 * Mobile-optimized expense form wrapper
 * [UPDATED - Mobile-First - 2025-01-22]
 * Uses MobileSheet for mobile presentation, wraps ExpenseFormContent
 */
interface MobileExpenseFormProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  entryId?: string
}

export function MobileExpenseForm({ isOpen, onClose, onSuccess, entryId }: MobileExpenseFormProps) {
  if (!isOpen) return null
  
  return (
    <MobileSheet isOpen={isOpen} onClose={onClose} title="Add Expense">
      <ExpenseFormContent onClose={onClose} onSuccess={onSuccess} entryId={entryId} />
    </MobileSheet>
  )
}

