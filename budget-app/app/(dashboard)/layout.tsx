'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Sidebar } from '@/components/layout/Sidebar'
import { BottomNav } from '@/components/layout/BottomNav'
import { MobileDrawer } from '@/components/layout/MobileDrawer'
import { IonMenuButton, IonHeader, IonToolbar, IonTitle, IonButtons } from '@ionic/react'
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
  // #region agent log
  useEffect(() => {
    const layoutMountStart = performance.now();
    const mountTimestamp = new Date().getTime();
    fetch('http://127.0.0.1:7248/ingest/0861df5e-140e-468a-8f62-f2cd7250e175',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/(dashboard)/layout.tsx:mount-start',message:'Dashboard layout mounting',data:{pathname:window.location.pathname},timestamp:mountTimestamp,sessionId:'debug-session',runId:'run1',hypothesisId:'I'})}).catch(()=>{});
    
    // Check if styles are loaded
    const checkStyles = () => {
      const testEl = document.createElement('div');
      testEl.className = 'flex items-center';
      document.body.appendChild(testEl);
      const computedStyle = window.getComputedStyle(testEl);
      const hasFlex = computedStyle.display === 'flex' || computedStyle.display === '-webkit-flex';
      document.body.removeChild(testEl);
      const layoutMountEnd = performance.now();
      const layoutMountDuration = layoutMountEnd - layoutMountStart;
      fetch('http://127.0.0.1:7248/ingest/0861df5e-140e-468a-8f62-f2cd7250e175',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/(dashboard)/layout.tsx:mount-complete',message:'Dashboard layout mounted',data:{hasFlex,layoutMountDuration},timestamp:new Date().getTime(),sessionId:'debug-session',runId:'run1',hypothesisId:'I'})}).catch(()=>{});
    };
    
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', checkStyles);
    } else {
      setTimeout(checkStyles, 100);
    }
  }, []);
  // #endregion

  return (
    <div className="flex h-screen flex-col">
      {/* Mobile: Top bar with Ionic menu button */}
      <div className="lg:hidden" id="mobile-main-content">
        <ClientOnly>
          <IonHeader suppressHydrationWarning>
            <IonToolbar suppressHydrationWarning>
              <IonButtons slot="start" suppressHydrationWarning>
                <IonMenuButton menu="mobile-menu" suppressHydrationWarning></IonMenuButton>
              </IonButtons>
              <IonTitle suppressHydrationWarning>
                <Link href="/dashboard" style={{ textDecoration: 'none', color: 'inherit' }}>
                  Budget App
                </Link>
              </IonTitle>
            </IonToolbar>
          </IonHeader>
        </ClientOnly>
      </div>
      
      {/* Desktop Navigation */}
      <Navbar className="hidden lg:flex" />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar className="hidden lg:flex" />
        {/* Main Content */}
        <main className="
          flex-1 
          overflow-y-auto 
          bg-gray-50 
          pt-4 pb-20        {/* Mobile: padding for bottom nav */}
          lg:pt-6 lg:pb-6  {/* Desktop: standard padding */}
          px-4              {/* Mobile: 16px horizontal padding */}
          lg:px-6           {/* Desktop: 24px horizontal padding */}
        ">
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

