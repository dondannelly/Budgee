'use client'

import { useEffect, useState } from 'react'

/**
 * ClientOnly component - prevents SSR for children
 * Useful for components that have hydration mismatches (like Ionic components)
 * Renders placeholder during SSR and initial hydration, then updates after mount
 */
export function ClientOnly({ children }: { children: React.ReactNode }) {
  const [hasMounted, setHasMounted] = useState(false)

  useEffect(() => {
    setHasMounted(true)
  }, [])

  // Return placeholder during SSR and initial hydration
  // Return children only after useEffect runs (after hydration completes)
  if (!hasMounted) {
    return <div style={{ display: 'contents' }} suppressHydrationWarning aria-hidden="true" />
  }

  return <>{children}</>
}

