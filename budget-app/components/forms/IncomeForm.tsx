'use client'

import { MobileIncomeForm } from './MobileIncomeForm'
import { IncomeFormContent } from './IncomeFormContent'

/**
 * Income form component with mobile/desktop conditional rendering
 * [UPDATED - Mobile-First - 2025-01-22]
 * Mobile: Uses MobileSheet (bottom sheet)
 * Desktop: Uses modal (centered)
 */
interface IncomeFormProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  entryId?: string
}

export function IncomeForm({ isOpen, onClose, onSuccess, entryId }: IncomeFormProps) {
  if (!isOpen) return null

  return (
    <>
      {/* Mobile: Bottom Sheet */}
      <div className="lg:hidden">
        <MobileIncomeForm
          isOpen={isOpen}
          onClose={onClose}
          onSuccess={onSuccess}
          entryId={entryId}
        />
      </div>
      {/* Desktop: Modal */}
      <div className="hidden lg:block">
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Add Income</h2>
            <IncomeFormContent
              onClose={onClose}
              onSuccess={onSuccess}
              entryId={entryId}
            />
          </div>
        </div>
      </div>
    </>
  )
}

