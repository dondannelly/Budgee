/**
 * Error logging utility for debug mode
 * Automatically captures and logs errors to debug.log file
 */

const LOG_ENDPOINT = 'http://127.0.0.1:7248/ingest/0861df5e-140e-468a-8f62-f2cd7250e175';

interface ErrorLogData {
  errorType: string;
  errorMessage: string;
  errorStack?: string;
  errorName?: string;
  location?: string;
  componentStack?: string;
  timestamp: number;
  sessionId: string;
  runId: string;
  hypothesisId?: string;
  additionalData?: Record<string, unknown>;
}

/**
 * Logs an error to the debug log file
 */
export function logError(error: Error | unknown, context?: {
  location?: string;
  componentStack?: string;
  hypothesisId?: string;
  additionalData?: Record<string, unknown>;
}): void {
  const errorData: ErrorLogData = {
    errorType: error instanceof Error ? error.constructor.name : typeof error,
    errorMessage: error instanceof Error ? error.message : String(error),
    errorStack: error instanceof Error ? error.stack : undefined,
    errorName: error instanceof Error ? error.name : undefined,
    location: context?.location || 'unknown',
    componentStack: context?.componentStack,
    timestamp: Date.now(),
    sessionId: 'debug-session',
    runId: 'run1',
    hypothesisId: context?.hypothesisId,
    additionalData: context?.additionalData,
  };

  // Send to debug log endpoint
  fetch(LOG_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      location: errorData.location,
      message: `ERROR: ${errorData.errorType} - ${errorData.errorMessage}`,
      data: {
        errorType: errorData.errorType,
        errorMessage: errorData.errorMessage,
        errorStack: errorData.errorStack,
        errorName: errorData.errorName,
        componentStack: errorData.componentStack,
        ...errorData.additionalData,
      },
      timestamp: errorData.timestamp,
      sessionId: errorData.sessionId,
      runId: errorData.runId,
      hypothesisId: errorData.hypothesisId,
    }),
  }).catch(() => {
    // Silently fail if logging endpoint is unavailable
  });
}

/**
 * Sets up global error handlers
 */
export function setupGlobalErrorHandlers(): void {
  // Handle unhandled promise rejections
  if (typeof window !== 'undefined') {
    window.addEventListener('unhandledrejection', (event) => {
      logError(event.reason, {
        location: 'global:unhandledrejection',
        additionalData: {
          promiseRejection: true,
          eventType: 'unhandledrejection',
        },
      });
    });

    // Handle general errors
    window.addEventListener('error', (event) => {
      logError(event.error || new Error(event.message), {
        location: `global:error:${event.filename}:${event.lineno}`,
        additionalData: {
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
          message: event.message,
        },
      });
    });
  }
}

