'use client'

import { IonButton, IonIcon } from '@ionic/react'
import { moonOutline, sunnyOutline } from 'ionicons/icons'
import { useTheme } from './ThemeProvider'

interface ThemeToggleProps {
  className?: string
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme()

  const isDark = theme === 'dark'

  return (
    <IonButton
      fill="clear"
      color="primary"
      onClick={toggleTheme}
      className={className}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
    >
      <IonIcon slot="icon-only" icon={isDark ? sunnyOutline : moonOutline} />
    </IonButton>
  )
}

