'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  IonList,
  IonItem,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonButton,
} from '@ionic/react'
import { ClientOnly } from '@/components/ClientOnly'
import toast from 'react-hot-toast'

interface PreferencesViewProps {
  user: { id: string }
  profile: {
    currency: string
    pay_frequency: 'weekly' | 'biweekly' | 'monthly'
    week_start_day: number
  } | null
  onSaved?: () => void
}

const WEEK_DAYS = [
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
]

export function PreferencesView({ user, profile, onSaved }: PreferencesViewProps) {
  const [currency, setCurrency] = useState(profile?.currency || 'USD')
  const [payFrequency, setPayFrequency] = useState(profile?.pay_frequency || 'monthly')
  const [weekStartDay, setWeekStartDay] = useState(profile?.week_start_day ?? 0)
  const [isLoading, setIsLoading] = useState(false)
  const supabase = createClient()

  const handleSave = async () => {
    setIsLoading(true)
    try {
      const { error } = await supabase
        .from('user_profiles')
        .upsert({
          id: user.id,
          currency,
          pay_frequency: payFrequency,
          week_start_day: weekStartDay,
        })

      if (error) throw error

      toast.success('Account preferences saved successfully!')
      onSaved?.()
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Failed to save preferences')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <ClientOnly>
      <IonList lines="full" className="ion-no-margin">
        <IonItem lines="full" suppressHydrationWarning>
          <IonLabel position="stacked">Currency</IonLabel>
          <IonSelect
            value={currency}
            onIonChange={(e) => setCurrency(e.detail.value)}
            interface="action-sheet"
            placeholder="Select currency"
            suppressHydrationWarning
          >
            <IonSelectOption value="USD">USD ($)</IonSelectOption>
            <IonSelectOption value="EUR">EUR (€)</IonSelectOption>
            <IonSelectOption value="GBP">GBP (£)</IonSelectOption>
            <IonSelectOption value="CAD">CAD ($)</IonSelectOption>
            <IonSelectOption value="AUD">AUD ($)</IonSelectOption>
          </IonSelect>
        </IonItem>
        <IonItem lines="full" suppressHydrationWarning>
          <IonLabel position="stacked">Pay Frequency</IonLabel>
          <IonSelect
            value={payFrequency}
            onIonChange={(e) => setPayFrequency(e.detail.value)}
            interface="action-sheet"
            placeholder="Select frequency"
            suppressHydrationWarning
          >
            <IonSelectOption value="weekly">Weekly</IonSelectOption>
            <IonSelectOption value="biweekly">Biweekly</IonSelectOption>
            <IonSelectOption value="monthly">Monthly</IonSelectOption>
          </IonSelect>
        </IonItem>
        <IonItem lines="full" suppressHydrationWarning>
          <IonLabel position="stacked">Week Start Day</IonLabel>
          <IonSelect
            value={String(weekStartDay)}
            onIonChange={(e) => setWeekStartDay(Number(e.detail.value))}
            interface="action-sheet"
            placeholder="Select day"
            suppressHydrationWarning
          >
            {WEEK_DAYS.map((d) => (
              <IonSelectOption key={d.value} value={String(d.value)}>
                {d.label}
              </IonSelectOption>
            ))}
          </IonSelect>
        </IonItem>
        <IonItem lines="none" className="ion-padding-top">
          <IonButton expand="block" onClick={handleSave} disabled={isLoading}>
            {isLoading ? 'Saving…' : 'Save Preferences'}
          </IonButton>
        </IonItem>
      </IonList>
    </ClientOnly>
  )
}
