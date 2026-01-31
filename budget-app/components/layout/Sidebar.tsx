'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils/cn'
import { useAccountModal } from '@/components/account/AccountModalContext'

/**
 * Sidebar component for desktop navigation
 * [UPDATED - Mobile-First - 2025-01-22]
 * Hidden on mobile, shown on desktop
 */
const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: '📊', opensModal: false },
  { name: 'Budget', href: '/budget', icon: '💰', opensModal: false },
  { name: 'Account', href: '/account', icon: '⚙️', opensModal: true },
]

interface SidebarProps {
  className?: string
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname()
  const { openAccountModal, isOpen: isAccountModalOpen } = useAccountModal()

  // #region agent log
  useEffect(() => {
    fetch('http://127.0.0.1:7246/ingest/a3b8e12f-fa4e-4641-9062-a4d2ebffcd24', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        location: 'Sidebar.tsx:Sidebar',
        message: 'Sidebar mounted (persistent left nav on desktop)',
        data: { className: className ?? '' },
        timestamp: Date.now(),
        sessionId: 'debug-session',
        runId: 'run1',
        hypothesisId: 'H1',
      }),
    }).catch(() => {})
  }, [className])
  // #endregion
  return (
    <div className={cn("flex h-full w-64 flex-col border-r border-gray-200 bg-gray-50", className)} suppressHydrationWarning>
      <nav className="flex-1 space-y-1 px-2 py-4">
        {navigation.map((item) => {
          const isActive = item.opensModal
            ? isAccountModalOpen
            : pathname === item.href || pathname?.startsWith(item.href + '/')
          if (item.opensModal) {
            return (
              <button
                key={item.name}
                type="button"
                onClick={openAccountModal}
                className={cn(
                  'group flex w-full items-center rounded-md px-3 py-2 text-left text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-blue-50 text-blue-700 dark:bg-slate-800 dark:text-slate-100'
                    : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50'
                )}
              >
                <span className="mr-3 text-lg">{item.icon}</span>
                {item.name}
              </button>
            )
          }
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'group flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-blue-50 text-blue-700 dark:bg-slate-800 dark:text-slate-100'
                  : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50'
              )}
              suppressHydrationWarning
            >
              <span className="mr-3 text-lg">{item.icon}</span>
              {item.name}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}

