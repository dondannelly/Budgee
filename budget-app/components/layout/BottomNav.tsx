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

  // #region agent log
  useEffect(() => {
    fetch('http://127.0.0.1:7248/ingest/0861df5e-140e-468a-8f62-f2cd7250e175',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'components/layout/BottomNav.tsx:mount',message:'BottomNav component mounting',data:{pathname,hasMounted:true},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'G'})}).catch(()=>{});
    
    // Check if tab bar is in DOM and styled
    setTimeout(() => {
      const tabBar = document.querySelector('ion-tab-bar');
      const tabButtons = document.querySelectorAll('ion-tab-button');
      const tabBarStyle = tabBar ? window.getComputedStyle(tabBar) : null;
      const firstButton = tabButtons[0] ? window.getComputedStyle(tabButtons[0]) : null;
      fetch('http://127.0.0.1:7248/ingest/0861df5e-140e-468a-8f62-f2cd7250e175',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'components/layout/BottomNav.tsx:dom-check',message:'Checking if IonTabBar is in DOM and styled',data:{hasTabBar:!!tabBar,tabButtonCount:tabButtons.length,tabBarDisplay:tabBarStyle?.display,tabBarPosition:tabBarStyle?.position,tabBarBottom:tabBarStyle?.bottom,tabBarHeight:tabBarStyle?.height,buttonDisplay:firstButton?.display},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'G'})}).catch(()=>{});
    }, 500);

    // Add click listeners to track navigation
    const handleTabClick = (e: Event) => {
      const target = e.target as HTMLElement;
      const tabButton = target.closest('ion-tab-button');
      if (tabButton) {
        const href = tabButton.getAttribute('data-href');
        fetch('http://127.0.0.1:7248/ingest/0861df5e-140e-468a-8f62-f2cd7250e175',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'components/layout/BottomNav.tsx:tab-click',message:'Tab button clicked',data:{href,currentPath:pathname},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H'})}).catch(()=>{});
      }
    };
    
    document.addEventListener('click', handleTabClick);
    return () => {
      document.removeEventListener('click', handleTabClick);
    };
  }, [pathname]);
  // #endregion

  const handleTabClick = useCallback((href: string) => {
    // #region agent log
    fetch('http://127.0.0.1:7248/ingest/0861df5e-140e-468a-8f62-f2cd7250e175',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'components/layout/BottomNav.tsx:handleTabClick',message:'Handling tab click with Next.js router',data:{href,currentPath:pathname},timestamp:new Date().getTime(),sessionId:'debug-session',runId:'run1',hypothesisId:'H'})}).catch(()=>{});
    // #endregion
    router.push(href);
  }, [router, pathname]);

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

