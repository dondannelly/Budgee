'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { IonList, IonItem, IonLabel, IonText } from '@ionic/react'
import { ClientOnly } from '@/components/ClientOnly'
import { ImportWizard } from '@/components/import/ImportWizard'

interface DataImportViewProps {
  onAccountCreated?: () => void
}

export function DataImportView({ onAccountCreated }: DataImportViewProps) {
  const router = useRouter()
  const [importOpen, setImportOpen] = useState(false)

  const handleAccountCreated = () => {
    router.refresh()
    onAccountCreated?.()
  }

  return (
    <ClientOnly>
      <IonList lines="full" className="ion-no-margin">
        <IonItem lines="none" className="ion-padding-vertical">
          <IonLabel className="ion-text-wrap">
            <IonText color="medium">
              <p className="ion-no-margin">
                Import past expenses and income from a CSV or JSON file. Bank statement CSVs are auto-detected and split by amount sign.
              </p>
            </IonText>
          </IonLabel>
        </IonItem>
        <IonItem button onClick={() => setImportOpen(true)} detail suppressHydrationWarning>
          <IonLabel suppressHydrationWarning>Import from file</IonLabel>
        </IonItem>
        <IonItem button href="/templates/expenses-sample.csv" download detail suppressHydrationWarning>
          <IonLabel suppressHydrationWarning>Download expense template</IonLabel>
        </IonItem>
        <IonItem button href="/templates/income-sample.csv" download detail suppressHydrationWarning>
          <IonLabel suppressHydrationWarning>Download income template</IonLabel>
        </IonItem>
      </IonList>

      <ImportWizard
        isOpen={importOpen}
        onClose={() => setImportOpen(false)}
        onAccountCreated={handleAccountCreated}
      />
    </ClientOnly>
  )
}
