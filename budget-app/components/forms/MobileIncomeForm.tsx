'use client'

import { MobileSheet } from '@/components/ui/MobileSheet'
import { IncomeFormContent } from './IncomeFormContent'

/**
 * Mobile-optimized income form wrapper
 * [UPDATED - Mobile-First - 2025-01-22]
 * Uses MobileSheet for mobile presentation, wraps IncomeFormContent
 */
interface MobileIncomeFormProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  entryId?: string
}

export function MobileIncomeForm({ isOpen, onClose, onSuccess, entryId }: MobileIncomeFormProps) {
  if (!isOpen) return null
  
  return (
    <MobileSheet isOpen={isOpen} onClose={onClose} title="Add Income">
      <IncomeFormContent onClose={onClose} onSuccess={onSuccess} entryId={entryId} />
    </MobileSheet>
  )
}



