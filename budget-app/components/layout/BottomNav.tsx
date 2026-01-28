'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useCallback } from 'react'
import { IonTabBar, IonTabButton, IonLabel, IonIcon } from '@ionic/react'
import { 
  statsChartOutline, 
  statsChart, 
  walletOutline, 
  wallet, 
  folderOutline, 
  folder, 
  settingsOutline, 
  settings 
} from 'ionicons/icons'
import { ClientOnly } from '@/components/ClientOnly'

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
    tab: 'dashboard'
  },
  { 
    name: 'Budget', 
    href: '/budget', 
    icon: walletOutline, 
    iconSelected: wallet,
    tab: 'budget'
  },
  { 
    name: 'Categories', 
    href: '/categories', 
    icon: folderOutline, 
    iconSelected: folder,
    tab: 'categories'
  },
  { 
    name: 'Settings', 
    href: '/settings', 
    icon: settingsOutline, 
    iconSelected: settings,
    tab: 'settings'
  },
]

export function BottomNav() {
  const pathname = usePathname()
  const router = useRouter()

  const handleTabClick = useCallback((href: string) => {
    router.push(href);
  }, [router]);

  return (
    <ClientOnly>
      <IonTabBar 
        slot="bottom" 
        className="lg:hidden safe-area-inset-bottom bottom-nav-bar"
      >
        {navigation.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(item.href + '/')
          
          return (
            <IonTabButton
              key={item.href}
              tab={item.tab}
              selected={isActive}
              data-href={item.href}
              onClick={(e) => {
                e.preventDefault();
                handleTabClick(item.href);
              }}
            >
              <IonIcon icon={isActive ? item.iconSelected : item.icon} />
              <IonLabel>{item.name}</IonLabel>
            </IonTabButton>
          )
        })}
      </IonTabBar>
    </ClientOnly>
  )
}

