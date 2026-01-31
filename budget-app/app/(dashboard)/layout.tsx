'use client'

import { useEffect } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { BottomNav } from '@/components/layout/BottomNav'
import { AccountModalProvider } from '@/components/account/AccountModalContext'
import { AccountModal } from '@/components/account/AccountModal'

/**
 * Dashboard layout with mobile-first navigation
 * Mobile: Bottom navigation bar; Desktop: Top navbar with hamburger that opens drawer (no persistent sidebar)
 */
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // #region agent log
  useEffect(() => {
    const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1024
    fetch('http://127.0.0.1:7246/ingest/a3b8e12f-fa4e-4641-9062-a4d2ebffcd24', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        location: 'layout.tsx:DashboardLayout',
        message: 'Desktop nav visibility (sidebar vs drawer)',
        data: { isDesktop, hasNavbar: true, hasSidebar: false },
        timestamp: Date.now(),
        sessionId: 'debug-session',
        runId: 'run1',
        hypothesisId: 'H1',
      }),
    }).catch(() => {})
  }, [])
  // #endregion
  return (
    <AccountModalProvider>
    <div className="flex h-screen flex-col">
      {/* Desktop: Navbar with hamburger that opens IonMenu drawer (no persistent sidebar) */}
      <Navbar className="hidden lg:flex" />
      <div className="flex flex-1 overflow-hidden">
        {/* Main Content */}
        <main
          id="mobile-main-content"
          className="
          flex-1 
          overflow-y-auto 
          pt-4 pb-20        {/* Mobile: padding for bottom nav */}
          lg:pt-6 lg:pb-6  {/* Desktop: standard padding */}
          px-4              {/* Mobile: 16px horizontal padding */}
          lg:px-6           {/* Desktop: 24px horizontal padding */}
        "
          style={{
            background: 'var(--background)',
            color: 'var(--foreground)',
          }}
        >
          {children}
        </main>
      </div>
      {/* Mobile Bottom Navigation */}
      <BottomNav />
      {/* Account modal (opened from nav) */}
      <AccountModal />
    </div>
    </AccountModalProvider>
  )
}

