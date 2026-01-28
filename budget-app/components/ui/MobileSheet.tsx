'use client'

import { useEffect } from 'react'
import { IonModal, IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonIcon } from '@ionic/react'
import { closeOutline } from 'ionicons/icons'
import { ClientOnly } from '@/components/ClientOnly'

interface MobileSheetProps {
  isOpen: boolean
  onClose: () => void
  children: React.ReactNode
  title?: string
}

/**
 * Mobile-optimized bottom sheet component
 * [UPDATED - Ionic Migration]
 * Uses Ionic IonModal with built-in animations
 * Slides up from bottom with backdrop, optimized for mobile touch interactions
 */
export function MobileSheet({ isOpen, onClose, children, title }: MobileSheetProps) {
  // Prevent body scroll when sheet is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  return (
    <ClientOnly>
      <IonModal
        isOpen={isOpen}
        onDidDismiss={onClose}
        initialBreakpoint={0.9}
        breakpoints={[0, 0.9]}
        handleBehavior="cycle"
        className="bottom-sheet-modal"
        suppressHydrationWarning
      >
        <IonHeader suppressHydrationWarning>
          <IonToolbar suppressHydrationWarning>
            {title && <IonTitle suppressHydrationWarning>{title}</IonTitle>}
            <IonButton
              slot="end"
              fill="clear"
              onClick={onClose}
              aria-label="Close"
              suppressHydrationWarning
            >
              <IonIcon icon={closeOutline} />
            </IonButton>
          </IonToolbar>
        </IonHeader>
        <IonContent className="ion-padding safe-area-inset-bottom" suppressHydrationWarning>
          {children}
        </IonContent>
      </IonModal>
    </ClientOnly>
  )
}
