'use client'

import { Navbar } from '@/components/layout/Navbar'
import { Sidebar } from '@/components/layout/Sidebar'
import { BottomNav } from '@/components/layout/BottomNav'
import { MobileDrawer } from '@/components/layout/MobileDrawer'
import { IonButton, IonIcon } from '@ionic/react'
import { arrowBack, menu as menuIcon } from 'ionicons/icons'
import { ClientOnly } from '@/components/ClientOnly'

/**
 * Dashboard layout with mobile-first navigation
 * [UPDATED - Mobile-First - 2025-01-22]
 * Mobile: Bottom navigation bar, hamburger menu for drawer
 * Desktop: Top navbar and sidebar
 */
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex h-screen flex-col">
      {/* Mobile: Floating Ionic button (icon + text, no top bar) */}
      <div className="lg:hidden">
        <ClientOnly>
          <div
            className="fixed left-4 top-4 z-50"
            suppressHydrationWarning
          >
            <IonButton
              color="primary"
              shape="round"
              onClick={async () => {
                try {
                  const target =
                    typeof document !== 'undefined'
                      ? (document.querySelector('ion-menu[menu-id="mobile-menu"]') ||
                          document.querySelector('ion-menu[menuid="mobile-menu"]'))
                      : null

                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  await (target as any)?.open?.()
                } catch {
                  // fail silently in UI; optional: add toast if needed
                }
              }}
              suppressHydrationWarning
            >
              <IonIcon slot="start" icon={arrowBack} aria-hidden="true" />
              Menu
            </IonButton>
          </div>
        </ClientOnly>
      </div>
      
      
      {/* Desktop Navigation */}
      <Navbar className="hidden lg:flex" />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar className="hidden lg:flex" />
        {/* Main Content */}
        <main
          id="mobile-main-content"
          className="
          flex-1 
          overflow-y-auto 
          bg-gray-50 
          pt-4 pb-20        {/* Mobile: padding for bottom nav */}
          lg:pt-6 lg:pb-6  {/* Desktop: standard padding */}
          px-4              {/* Mobile: 16px horizontal padding */}
          lg:px-6           {/* Desktop: 24px horizontal padding */}
        "
        >
          {children}
        </main>
      </div>
      {/* Mobile Bottom Navigation */}
      <BottomNav />
      {/* Mobile Drawer - IonMenu */}
      <MobileDrawer />
    </div>
  )
}

