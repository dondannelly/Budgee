'use client'

import React from 'react'
import { IonItem, IonLabel, IonInput } from '@ionic/react'
import { ClientOnly } from '@/components/ClientOnly'

/**
 * Input component with mobile-first optimizations
 * [UPDATED - Ionic Migration]
 * Uses Ionic IonInput with IonItem and IonLabel
 * Touch-optimized with larger height and text size for mobile
 */
export interface InputProps extends React.ComponentProps<typeof IonInput> {
  label?: string
  error?: string
  inputMode?: 'none' | 'text' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal' | 'search'
}

export const Input = React.forwardRef<HTMLIonInputElement, InputProps>(
  ({ type = 'text', label, error, id, inputMode, className = '', ...props }, ref) => {
    const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`
    
    // Auto-detect inputMode based on type if not provided
    const autoInputMode = inputMode || (
      type === 'number' || type === 'tel' ? 'numeric' :
      type === 'email' ? 'email' :
      type === 'url' ? 'url' :
      type === 'search' ? 'search' :
      undefined
    )

    return (
      <div className={className}>
        <ClientOnly>
          <IonItem className={error ? 'ion-invalid' : ''} lines="full" suppressHydrationWarning>
            {label && (
              <IonLabel position="stacked">{label}</IonLabel>
            )}
            <IonInput
              ref={ref}
              type={type}
              id={inputId}
              inputMode={autoInputMode}
              placeholder={props.placeholder}
              value={props.value}
              onIonInput={(e) => {
                if (props.onChange) {
                  // Convert Ionic event to standard React event
                  const syntheticEvent = {
                    target: { value: e.detail.value },
                  } as React.ChangeEvent<HTMLInputElement>
                  props.onChange(syntheticEvent)
                }
              }}
              onIonBlur={props.onBlur}
              onIonFocus={props.onFocus}
              disabled={props.disabled}
              required={props.required}
              suppressHydrationWarning
              {...(props as any)}
            />
            {error && (
              <div slot="error" className="ion-invalid ion-touch-icon">
                {error}
              </div>
            )}
          </IonItem>
        </ClientOnly>
        {error && (
          <div className="text-sm text-red-500 mt-1 ml-4">{error}</div>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'
