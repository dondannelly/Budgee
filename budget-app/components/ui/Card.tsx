'use client'

import React from 'react'
import { IonCard, IonCardHeader, IonCardTitle, IonCardContent } from '@ionic/react'
import { ClientOnly } from '@/components/ClientOnly'

/**
 * Card component with mobile-first optimizations
 * [UPDATED - Ionic Migration]
 * Uses Ionic IonCard with responsive padding
 * Mobile-optimized padding and spacing
 */
interface CardProps extends React.ComponentProps<typeof IonCard> {
  title?: string
  description?: string
  children?: React.ReactNode
}

export const Card = React.forwardRef<HTMLIonCardElement, CardProps>(
  ({ title, description, children, className = '', ...props }, ref) => {
    // Ensure className is always a string and merge with props.className if present
    const finalClassName = typeof className === 'string' ? className : ''
    const propsClassName = typeof props.className === 'string' ? props.className : ''
    const mergedClassName = [finalClassName, propsClassName].filter(Boolean).join(' ') || ''
    
    // Remove className from props to avoid override
    const { className: _, ...restProps } = props
    
    return (
      <ClientOnly>
        <IonCard
          ref={ref}
          className={mergedClassName}
          suppressHydrationWarning
          {...restProps}
        >
        {(title || description) && (
          <IonCardHeader className="p-4 pb-3 lg:p-6 lg:pb-4" suppressHydrationWarning>
            {title && (
              <IonCardTitle className="text-lg font-semibold text-gray-900 mb-1" suppressHydrationWarning>
                {title}
              </IonCardTitle>
            )}
            {description && (
              <p className="text-sm text-gray-500 mt-1">
                {description}
              </p>
            )}
          </IonCardHeader>
        )}
        <IonCardContent 
          className="p-4 lg:p-6" 
          suppressHydrationWarning
        >
          {children}
        </IonCardContent>
      </IonCard>
      </ClientOnly>
    )
  }
)

Card.displayName = 'Card'
