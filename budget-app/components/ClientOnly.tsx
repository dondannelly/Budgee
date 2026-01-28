'use client'

import { useEffect, useState } from 'react'

/**
 * ClientOnly component - prevents SSR for children
 * Useful for components that have hydration mismatches (like Ionic components)
 * Renders placeholder during SSR and initial hydration, then updates after mount
 */
export function ClientOnly({ children }: { children: React.ReactNode }) {
  const [hasMounted, setHasMounted] = useState(false)

  // #region agent log
  useEffect(() => {
    const startTime = performance.now();
    fetch('http://127.0.0.1:7248/ingest/0861df5e-140e-468a-8f62-f2cd7250e175',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'components/ClientOnly.tsx:useEffect-start',message:'ClientOnly useEffect starting',data:{timestamp:Date.now()},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
    setHasMounted(true)
    const endTime = performance.now();
    fetch('http://127.0.0.1:7248/ingest/0861df5e-140e-468a-8f62-f2cd7250e175',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'components/ClientOnly.tsx:useEffect-end',message:'ClientOnly mounted, rendering children',data:{duration:endTime-startTime},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
  }, [])
  // #endregion

  // Return placeholder during SSR and initial hydration
  // Return children only after useEffect runs (after hydration completes)
  if (!hasMounted) {
    // #region agent log
    if (typeof window !== 'undefined') {
      fetch('http://127.0.0.1:7248/ingest/0861df5e-140e-468a-8f62-f2cd7250e175',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'components/ClientOnly.tsx:not-mounted',message:'ClientOnly returning placeholder',data:{timestamp:Date.now()},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
    }
    // #endregion
    return <div style={{ display: 'contents' }} suppressHydrationWarning aria-hidden="true" />
  }

  return <>{children}</>
}

