'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { IonContent, IonHeader, IonMenu, IonTitle, IonToolbar, IonList, IonItem, IonLabel, IonButton } from '@ionic/react'
import { ClientOnly } from '@/components/ClientOnly'
import toast from 'react-hot-toast'

/**
 * Mobile drawer component using IonMenu
 * [UPDATED - Ionic Menu - 2025-01-22]
 * Uses Ionic's IonMenu component for native mobile drawer behavior
 * Same structure as Navbar but for mobile use
 */
export function MobileDrawer() {
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) {
      toast.error('Failed to log out')
    } else {
      toast.success('Logged out successfully')
      router.push('/login')
      router.refresh()
    }
  }

  return (
    <ClientOnly>
      <IonMenu menuId="mobile-menu" contentId="mobile-main-content" side="start" type="overlay" suppressHydrationWarning>
        <IonHeader suppressHydrationWarning>
          <IonToolbar suppressHydrationWarning>
            <IonTitle suppressHydrationWarning>Menu</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonContent suppressHydrationWarning>
          <IonList suppressHydrationWarning>
            <IonItem button={true} detail={false} routerLink="/settings" suppressHydrationWarning>
              <IonLabel suppressHydrationWarning>Profile</IonLabel>
            </IonItem>
            <IonItem button={true} detail={false} routerLink="/help" suppressHydrationWarning>
              <IonLabel suppressHydrationWarning>Help</IonLabel>
            </IonItem>
          </IonList>
          
          {/* Logout Button */}
          <div className="ion-padding">
            <IonButton 
              expand="block" 
              color="danger" 
              fill="outline"
              onClick={handleLogout}
              suppressHydrationWarning
            >
              Logout
            </IonButton>
          </div>
        </IonContent>
      </IonMenu>
    </ClientOnly>
  )
}



