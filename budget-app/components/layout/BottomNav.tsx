'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useCallback } from 'react'
import { IonTabBar, IonTabButton, IonLabel, IonIcon } from '@ionic/react'
import {
  statsChartOutline,
  statsChart,
  walletOutline,
  wallet,
  personOutline,
  person,
} from 'ionicons/icons'
import { ClientOnly } from '@/components/ClientOnly'
import { ThemeToggle } from './ThemeToggle'
import { useAccountModal } from '@/components/account/AccountModalContext'

/**
 * Mobile-first bottom navigation bar using Ionic Tabs
 * [UPDATED - Ionic Tabs - 2025-01-22]
 * Primary navigation for mobile devices, hidden on desktop
 * Uses Ionic's IonTabBar and IonTabButton for native styling
 */
const navigation = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: statsChartOutline,
    iconSelected: statsChart,
    tab: 'dashboard',
    opensModal: false,
  },
  {
    name: 'Budget',
    href: '/budget',
    icon: walletOutline,
    iconSelected: wallet,
    tab: 'budget',
    opensModal: false,
  },
  {
    name: 'Account',
    href: '/account',
    icon: personOutline,
    iconSelected: person,
    tab: 'account',
    opensModal: true,
  },
]

export function BottomNav() {
  const pathname = usePathname()
  const router = useRouter()
  const { openAccountModal, isOpen: isAccountModalOpen } = useAccountModal()

  const handleTabClick = useCallback(
    (item: (typeof navigation)[0]) => {
      if (item.opensModal) {
        openAccountModal()
      } else {
        router.push(item.href)
      }
    },
    [router, openAccountModal]
  )

  return (
    <ClientOnly>
      <IonTabBar
        slot="bottom"
        className="lg:hidden safe-area-inset-bottom bottom-nav-bar"
      >
        {navigation.map((item) => {
          const isActive =
            item.opensModal
              ? isAccountModalOpen
              : pathname === item.href || pathname?.startsWith(item.href + '/')

          return (
            <IonTabButton
              key={item.tab}
              tab={item.tab}
              selected={isActive}
              data-href={item.href}
              onClick={(e) => {
                e.preventDefault()
                handleTabClick(item)
              }}
            >
              <IonIcon icon={isActive ? item.iconSelected : item.icon} />
              <IonLabel>{item.name}</IonLabel>
            </IonTabButton>
          )
        })}
        {/* Theme toggle as an extra tab-style button */}
        <IonTabButton tab="theme-toggle">
          <ThemeToggle />
        </IonTabButton>
      </IonTabBar>
    </ClientOnly>
  )
}

