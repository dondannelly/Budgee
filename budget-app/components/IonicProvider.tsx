'use client'

import { useEffect } from 'react'
import { setupIonicReact } from '@ionic/react'

/**
 * Ionic React Provider Component
 * Initializes Ionic React for the application
 * Must be a client component since setupIonicReact uses React context
 * Ionic CSS is already loaded via globals.css, so styles apply immediately
 */
export function IonicProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Initialize Ionic React (only runs on client)
    // This sets up Ionic's internal state but doesn't affect CSS loading
    setupIonicReact()
  }, [])

  // Render children immediately - Ionic CSS is already loaded
  return <>{children}</>
}

