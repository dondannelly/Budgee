'use client'

import { IonGrid, IonRow, IonCol } from '@ionic/react'
import { ClientOnly } from '@/components/ClientOnly'

interface DashboardGridProps {
  children: React.ReactNode
}

export function DashboardGrid({ children }: DashboardGridProps) {
  return (
    <ClientOnly>
      <IonGrid className="ion-no-padding" suppressHydrationWarning>
        <IonRow suppressHydrationWarning>
          {children}
        </IonRow>
      </IonGrid>
    </ClientOnly>
  )
}

interface DashboardGridItemProps {
  children: React.ReactNode
}

export function DashboardGridItem({ children }: DashboardGridItemProps) {
  return (
    <IonCol size="12" sizeLg="6" className="ion-margin-bottom" suppressHydrationWarning>
      {children}
    </IonCol>
  )
}

