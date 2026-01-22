'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { ExpenseForm } from '@/components/forms/ExpenseForm'

export function AddExpenseButton() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Add Expense</Button>
      {isOpen && (
        <ExpenseForm
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          onSuccess={() => {
            setIsOpen(false)
            window.location.reload()
          }}
        />
      )}
    </>
  )
}

