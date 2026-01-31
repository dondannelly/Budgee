'use client'

import { IonList, IonItem, IonLabel } from '@ionic/react'
import { ClientOnly } from '@/components/ClientOnly'

export type AccountView = 'accounts' | 'preferences' | 'data-import' | 'profile' | 'categories'

interface AccountMenuProps {
  onSelectView: (view: AccountView) => void
  onLogout: () => void
}

const MENU_ITEMS: { view: AccountView; label: string }[] = [
  { view: 'accounts', label: 'Your Accounts' },
  { view: 'preferences', label: 'Preferences' },
  { view: 'categories', label: 'Categories & Jobs' },
  { view: 'data-import', label: 'Data Import' },
  { view: 'profile', label: 'Profile' },
]

export function AccountMenu({ onSelectView, onLogout }: AccountMenuProps) {
  return (
    <ClientOnly>
      <IonList lines="full" className="ion-no-margin">
        {MENU_ITEMS.map(({ view, label }) => (
          <IonItem
            key={view}
            button
            detail
            onClick={() => onSelectView(view)}
            suppressHydrationWarning
          >
            <IonLabel suppressHydrationWarning>{label}</IonLabel>
          </IonItem>
        ))}
        <IonItem
          button
          color="danger"
          onClick={onLogout}
          suppressHydrationWarning
        >
          <IonLabel suppressHydrationWarning>Logout</IonLabel>
        </IonItem>
      </IonList>
    </ClientOnly>
  )
}
