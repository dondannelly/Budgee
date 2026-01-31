'use client'

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'

interface AccountModalContextValue {
  isOpen: boolean
  openAccountModal: () => void
  closeAccountModal: () => void
}

const AccountModalContext = createContext<AccountModalContextValue | null>(null)

export function AccountModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)

  const openAccountModal = useCallback(() => {
    setIsOpen(true)
  }, [])

  const closeAccountModal = useCallback(() => {
    setIsOpen(false)
  }, [])

  return (
    <AccountModalContext.Provider
      value={{ isOpen, openAccountModal, closeAccountModal }}
    >
      {children}
    </AccountModalContext.Provider>
  )
}

export function useAccountModal(): AccountModalContextValue {
  const ctx = useContext(AccountModalContext)
  if (!ctx) {
    throw new Error('useAccountModal must be used within AccountModalProvider')
  }
  return ctx
}
