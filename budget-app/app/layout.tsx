import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "react-hot-toast";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { IonicProvider } from "@/components/IonicProvider";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { setupGlobalErrorHandlers } from "@/lib/debug/error-logger";
import "./globals.scss";

// Setup global error handlers
if (typeof window !== 'undefined') {
  setupGlobalErrorHandlers();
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
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased touch-pan-y`}
        style={{
          touchAction: "pan-y pinch-zoom",
          margin: 0,
          padding: 0,
        }}
      >
        <ErrorBoundary>
          <ThemeProvider>
            <IonicProvider>
              {children}
              {/* Mobile-First Toast Position - Single instance prevents hydration mismatch */}
              <Toaster position="bottom-center" />
            </IonicProvider>
          </ThemeProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
