'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { IncomeForm } from '@/components/forms/IncomeForm'

export function AddIncomeButton() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Add Income</Button>
      {isOpen && (
        <IncomeForm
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

