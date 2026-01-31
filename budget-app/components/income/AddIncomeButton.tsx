'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { IncomeForm } from '@/components/forms/IncomeForm'
import { IonButton, IonContent, IonItem, IonList, IonPopover } from '@ionic/react'
import { ExpenseForm } from '@/components/forms/ExpenseForm'
import { ClientOnly } from '@/components/ClientOnly'
import { addOutline } from 'ionicons/icons'
import { IonIcon } from '@ionic/react'

export function AddIncomeButton() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isIncomeOpen,  setIsIncomeOpen] = useState(false)
  const [isExpenseOpen, setIsExpenseOpen] = useState(false)
  return (

    <ClientOnly>
      <>
        <IonButton
          // Controlled open instead of relying on Ionic trigger wiring
          onClick={() => {
            // #region agent log
            try {
              fetch('http://127.0.0.1:7246/ingest/a3b8e12f-fa4e-4641-9062-a4d2ebffcd24', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  sessionId: 'debug-session',
                  runId: 'run1',
                  hypothesisId: 'H_btn',
                  location: 'components/income/AddIncomeButton.tsx:Button',
                  message: 'Open Menu button clicked',
                  data: { prevIsMenuOpen: isMenuOpen },
                  timestamp: Date.now(),
                }),
              }).catch(() => {})
            } catch {}
            // #endregion
            setIsMenuOpen(true)
          }}
          color="primary"
        >
          <IonIcon slot="icon-only" icon={addOutline} aria-hidden="true" />
        </IonButton>

        <IonPopover
          isOpen={isMenuOpen}
          onDidPresent={() => {
            // #region agent log
            try {
              fetch('http://127.0.0.1:7246/ingest/a3b8e12f-fa4e-4641-9062-a4d2ebffcd24', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  sessionId: 'debug-session',
                  runId: 'run1',
                  hypothesisId: 'H_pop',
                  location: 'components/income/AddIncomeButton.tsx:IonPopover',
                  message: 'Popover presented',
                  data: {},
                  timestamp: Date.now(),
                }),
              }).catch(() => {})
            } catch {}
            // #endregion
          }}
          onDidDismiss={() => {
            // #region agent log
            try {
              fetch('http://127.0.0.1:7246/ingest/a3b8e12f-fa4e-4641-9062-a4d2ebffcd24', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  sessionId: 'debug-session',
                  runId: 'run1',
                  hypothesisId: 'H_pop',
                  location: 'components/income/AddIncomeButton.tsx:IonPopover',
                  message: 'Popover dismissed',
                  data: {},
                  timestamp: Date.now(),
                }),
              }).catch(() => {})
            } catch {}
            // #endregion
            setIsMenuOpen(false)
          }}
          dismissOnSelect={true}
          suppressHydrationWarning
        >
          <IonContent>
            <IonList>
              <IonItem
                button={true}
                detail={false}
                onClick={() => {
                  // #region agent log
                  try {
                    fetch('http://127.0.0.1:7246/ingest/a3b8e12f-fa4e-4641-9062-a4d2ebffcd24', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        sessionId: 'debug-session',
                        runId: 'run1',
                        hypothesisId: 'H_income',
                        location: 'components/income/AddIncomeButton.tsx:IonItem',
                        message: 'Add Income clicked',
                        data: {},
                        timestamp: Date.now(),
                      }),
                    }).catch(() => {})
                  } catch {}
                  // #endregion
                  setIsMenuOpen(false)
                  setIsIncomeOpen(true)
                }}
              >
                Add Income
              </IonItem>
              <IonItem
                button={true}
                detail={false}
                onClick={() => {
                  // #region agent log
                  try {
                    fetch('http://127.0.0.1:7246/ingest/a3b8e12f-fa4e-4641-9062-a4d2ebffcd24', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        sessionId: 'debug-session',
                        runId: 'run1',
                        hypothesisId: 'H_expense',
                        location: 'components/income/AddIncomeButton.tsx:IonItem',
                        message: 'Add Expense clicked',
                        data: {},
                        timestamp: Date.now(),
                      }),
                    }).catch(() => {})
                  } catch {}
                  // #endregion
                  setIsMenuOpen(false)
                  setIsExpenseOpen(true)
                }}
              >
                Add Expense
              </IonItem>
              <IonItem button={true} id="nested-trigger">
                More options...
              </IonItem>

              <IonPopover
                trigger="nested-trigger"
                dismissOnSelect={true}
                side="end"
                suppressHydrationWarning
              >
                <IonContent>
                  <IonList>
                    <IonItem button={true} detail={false}>
                      Nested option
                    </IonItem>
                  </IonList>
                </IonContent>
              </IonPopover>
            </IonList>
          </IonContent>
        </IonPopover>

        {isIncomeOpen && (
          <IncomeForm
            isOpen={isIncomeOpen}
            onClose={() => setIsIncomeOpen(false)}
            onSuccess={() => {
              setIsIncomeOpen(false)
              window.location.reload()
            }}
          />
        )}

        {isExpenseOpen && (
          <ExpenseForm
            isOpen={isExpenseOpen}
            onClose={() => setIsExpenseOpen(false)}
            onSuccess={() => {
              setIsExpenseOpen(false)
              window.location.reload()
            }}
          />
        )}
      </>
    </ClientOnly>
    // <>
      
    //   <Button onClick={() => setIsOpen(true)}>Add Income</Button>
    //   {isOpen && (
    //     <IncomeForm
    //       isOpen={isOpen}
    //       onClose={() => setIsOpen(false)}
    //       onSuccess={() => {
    //         setIsOpen(false)
    //         window.location.reload()
    //       }}
    //     />
    //   )}
    // </>
  )
}

