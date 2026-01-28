'use client'

import { IonButtons, IonContent, IonHeader, IonMenu, IonMenuButton, IonPage, IonTitle, IonToolbar, IonList, IonItem, IonLabel } from '@ionic/react';
import { ClientOnly } from '@/components/ClientOnly'

/**
 * Navbar component for desktop navigation
 * [UPDATED - Mobile-First - 2025-01-22]
 * Hidden on mobile, shown on desktop (lg:flex)
 */
interface NavbarProps {
  className?: string
}

export function Navbar({ className }: NavbarProps) {
  // Navbar implementation with Ionic menu

  
  return (
    <div className={className} suppressHydrationWarning>
      <ClientOnly>
        <IonMenu contentId="main-content" suppressHydrationWarning>
          <IonHeader >
            <IonToolbar >
              <IonTitle >Menu</IonTitle>
            </IonToolbar>
          </IonHeader>
          <IonContent className="" >
            <IonList>
              <IonItem button={true} detail={false} routerLink="/dashboard" >
                <IonLabel>
                  Dashboard
                </IonLabel>
              </IonItem>
              <IonItem button={true} detail={false} routerLink="/budget" >
                <IonLabel>
                  Budget
                </IonLabel>
              </IonItem>
              <IonItem button={true} detail={false} routerLink="/categories" >
                <IonLabel>
                  Categories
                </IonLabel>
              </IonItem>
              <IonItem button={true} detail={false} routerLink="/settings" >
                <IonLabel>
                  Settings
                </IonLabel>
              </IonItem>
            </IonList>
          </IonContent>
        </IonMenu>
        <IonPage id="main-content" >
          <IonHeader >
            <IonToolbar >
              <IonButtons slot="start">
                <IonMenuButton ></IonMenuButton>
              </IonButtons>
              <IonTitle >Menu</IonTitle>
            </IonToolbar>
          </IonHeader>
        </IonPage>
      </ClientOnly>
    </div>
  );
}

