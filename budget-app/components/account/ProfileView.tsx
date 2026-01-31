'use client'

import { IonList, IonItem, IonLabel, IonText } from '@ionic/react'
import { ClientOnly } from '@/components/ClientOnly'

interface ProfileViewProps {
  user: { email?: string }
}

export function ProfileView({ user }: ProfileViewProps) {
  return (
    <ClientOnly>
      <IonList lines="full" className="ion-no-margin">
        <IonItem lines="none" suppressHydrationWarning>
          <IonLabel suppressHydrationWarning>
            <IonText color="medium">
              <p className="ion-no-margin">Email</p>
            </IonText>
            <p className="ion-no-margin ion-margin-top" suppressHydrationWarning>
              {user.email}
            </p>
          </IonLabel>
        </IonItem>
      </IonList>
    </ClientOnly>
  )
}
