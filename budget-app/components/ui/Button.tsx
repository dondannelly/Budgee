'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { IonButton, IonSpinner } from '@ionic/react'
import { buttonTap } from '@/lib/utils/animations'
import { ClientOnly } from '@/components/ClientOnly'

/**
 * Button component with mobile-first optimizations
 * [UPDATED - Ionic Migration]
 * Uses Ionic IonButton with Framer Motion animations
 * Touch-optimized with minimum 44px height
 */
interface ButtonProps extends React.ComponentProps<typeof IonButton> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  isLoading?: boolean
  children?: React.ReactNode
}

// Map our variants to Ionic button fill/color
const variantMap = {
  primary: { fill: 'solid' as const, color: 'primary' as const },
  secondary: { fill: 'outline' as const, color: 'medium' as const },
  outline: { fill: 'outline' as const, color: 'primary' as const },
  ghost: { fill: 'clear' as const, color: 'primary' as const },
  danger: { fill: 'solid' as const, color: 'danger' as const },
} as const

// Map our sizes to Ionic button sizes
const sizeMap = {
  sm: 'small' as const,
  md: 'default' as const,
  lg: 'large' as const,
} as const

export const Button = React.forwardRef<HTMLIonButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', isLoading, children, disabled, className = '', ...props }, ref) => {
    const ionicVariant = variantMap[variant]
    const ionicSize = sizeMap[size]
    
    // Mobile-first size classes for minimum touch targets
    const sizeClasses = {
      sm: 'min-h-[44px]', // 44px minimum
      md: 'min-h-[48px]', // 48px for medium
      lg: 'min-h-[56px]', // 56px for large/primary actions
    }

    return (
      <motion.div
        whileTap={disabled || isLoading ? undefined : buttonTap}
        className="inline-block"
      >
        <ClientOnly>
          <IonButton
            ref={ref}
            fill={ionicVariant.fill}
            color={ionicVariant.color}
            size={ionicSize}
            disabled={disabled || isLoading}
            className={`${sizeClasses[size]} ${className || ''}`.trim()}
            suppressHydrationWarning
            {...props}
          >
            {isLoading ? (
              <>
                <IonSpinner name="crescent" />
                <span className="ml-2">Loading...</span>
              </>
            ) : (
              children
            )}
          </IonButton>
        </ClientOnly>
      </motion.div>
    )
  }
)

Button.displayName = 'Button'
