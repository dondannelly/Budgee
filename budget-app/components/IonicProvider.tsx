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
  // #region agent log
  useEffect(() => {
    const startTime = performance.now();
    fetch('http://127.0.0.1:7248/ingest/0861df5e-140e-468a-8f62-f2cd7250e175',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'components/IonicProvider.tsx:useEffect-start',message:'IonicProvider useEffect starting',data:{timestamp:Date.now()},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
    // Initialize Ionic React (only runs on client)
    // This sets up Ionic's internal state but doesn't affect CSS loading
    setupIonicReact()
    const endTime = performance.now();
    fetch('http://127.0.0.1:7248/ingest/0861df5e-140e-468a-8f62-f2cd7250e175',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'components/IonicProvider.tsx:useEffect-end',message:'IonicProvider setupIonicReact completed',data:{duration:endTime-startTime},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
  }, [])
  // #endregion

  // #region agent log
  useEffect(() => {
    fetch('http://127.0.0.1:7248/ingest/0861df5e-140e-468a-8f62-f2cd7250e175',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'components/IonicProvider.tsx:render',message:'IonicProvider rendering children',data:{timestamp:Date.now()},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
  }, [])
  // #endregion

  // Render children immediately - Ionic CSS is already loaded
  return <>{children}</>
}

