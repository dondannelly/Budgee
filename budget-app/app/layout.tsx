import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "react-hot-toast";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { IonicProvider } from "@/components/IonicProvider";
import { setupGlobalErrorHandlers } from "@/lib/debug/error-logger";
import "./globals.css";

// #region agent log
if (typeof window !== 'undefined') {
    const checkStyles = () => {
      const startTime = performance.now();
      const testEl = document.createElement('div');
      testEl.className = 'flex items-center text-gray-900';
      document.body.appendChild(testEl);
      const computedStyle = window.getComputedStyle(testEl);
      const hasFlex = computedStyle.display === 'flex' || computedStyle.display === '-webkit-flex';
      const hasColor = computedStyle.color !== 'rgb(0, 0, 0)' || computedStyle.color.includes('gray');
      document.body.removeChild(testEl);
      const endTime = performance.now();
      fetch('http://127.0.0.1:7248/ingest/0861df5e-140e-468a-8f62-f2cd7250e175',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/layout.tsx:style-check',message:'Checking if custom utility styles are loaded',data:{hasFlex,hasColor,checkDuration:endTime-startTime},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
    };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkStyles);
  } else {
    setTimeout(checkStyles, 100);
  }
}
// #endregion

// Setup global error handlers
if (typeof window !== 'undefined') {
  setupGlobalErrorHandlers();
  // #region agent log
  fetch('http://127.0.0.1:7248/ingest/0861df5e-140e-468a-8f62-f2cd7250e175',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/layout.tsx:window-check',message:'Root layout window check',data:{hasWindow:true},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
  // #endregion
}

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Budget App - Personal Budget Management",
  description: "Manage your personal budget with income and expense tracking",
};

// Mobile-First Viewport Configuration [UPDATED - Mobile-First - 2025-01-22]
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover", // Support for safe areas (notches, home indicators)
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased touch-pan-y`}
        style={{ 
          touchAction: 'pan-y pinch-zoom',
          margin: 0,
          padding: 0,
          backgroundColor: '#ffffff',
          color: '#171717',
        }}
      >
        <ErrorBoundary>
          <IonicProvider>
            {children}
            {/* Mobile-First Toast Position - Single instance prevents hydration mismatch */}
            <Toaster position="bottom-center" />
          </IonicProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
