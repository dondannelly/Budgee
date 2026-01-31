'use client'

import { IonButtons, IonContent, IonHeader, IonMenu, IonMenuButton, IonPage, IonTitle, IonToolbar, IonList, IonItem, IonLabel } from '@ionic/react'
import { ClientOnly } from '@/components/ClientOnly'
import { ThemeToggle } from './ThemeToggle'
import { useAccountModal } from '@/components/account/AccountModalContext'

/**
 * Navbar component for desktop navigation
 * [UPDATED - Mobile-First - 2025-01-22]
 * Hidden on mobile, shown on desktop (lg:flex)
 */
interface NavbarProps {
  className?: string
}

export function Navbar({ className }: NavbarProps) {
  const { openAccountModal } = useAccountModal()

  return (
    <div className={className} suppressHydrationWarning>
      <ClientOnly>
        <IonMenu contentId="main-content" suppressHydrationWarning>
          <IonHeader>
            <IonToolbar>
              <IonTitle>Menu</IonTitle>
            </IonToolbar>
          </IonHeader>
          <IonContent>
            <IonList>
              <IonItem button={true} detail={false} routerLink="/dashboard">
                <IonLabel>Dashboard</IonLabel>
              </IonItem>
              <IonItem button={true} detail={false} routerLink="/budget">
                <IonLabel>Budget</IonLabel>
              </IonItem>
              <IonItem button={true} detail={false} onClick={openAccountModal}>
                <IonLabel>Account</IonLabel>
              </IonItem>
            </IonList>
          </IonContent>
        </IonMenu>
        <IonPage id="main-content">
          <IonHeader>
            <IonToolbar>
              <IonButtons slot="start">
                <IonMenuButton />
              </IonButtons>
              <IonTitle>Menu</IonTitle>
              <IonButtons slot="end">
                <ThemeToggle />
              </IonButtons>
            </IonToolbar>
          </IonHeader>
        </IonPage>
      </ClientOnly>
    </div>
  );
}
