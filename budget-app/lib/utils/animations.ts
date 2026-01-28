import { Variants, Transition } from 'framer-motion'

/**
 * Animation utilities for mobile-first native app experience
 * [UPDATED - Mobile-First - 2025-01-22]
 */

// Standard transition presets
export const transitions = {
  page: {
    type: 'tween' as const,
    ease: 'easeInOut' as const,
    duration: 0.3,
  },
  modal: {
    type: 'tween' as const,
    ease: 'easeOut' as const,
    duration: 0.4,
  },
  drawer: {
    type: 'tween' as const,
    ease: 'easeOut' as const,
    duration: 0.3,
  },
  fade: {
    type: 'tween' as const,
    ease: 'easeInOut' as const,
    duration: 0.2,
  },
  scale: {
    type: 'spring' as const,
    stiffness: 300,
    damping: 30,
  },
  stagger: {
    type: 'tween' as const,
    ease: 'easeOut' as const,
    duration: 0.3,
  },
} as const

// Page transition variants (slide left/right)
export const pageVariants: Variants = {
  initial: {
    opacity: 0,
    x: 20,
  },
  animate: {
    opacity: 1,
    x: 0,
  },
  exit: {
    opacity: 0,
    x: -20,
  },
}

export const pageTransition: Transition = transitions.page

// Modal/Sheet variants (slide up from bottom)
export const sheetVariants: Variants = {
  initial: {
    y: '100%',
    opacity: 0,
  },
  animate: {
    y: 0,
    opacity: 1,
  },
  exit: {
    y: '100%',
    opacity: 0,
  },
}

export const sheetTransition: Transition = transitions.modal

// Drawer variants (slide in from side)
export const drawerVariants: Variants = {
  initial: {
    x: '-100%',
    opacity: 0,
  },
  animate: {
    x: 0,
    opacity: 1,
  },
  exit: {
    x: '-100%',
    opacity: 0,
  },
}

export const drawerTransition: Transition = transitions.drawer

// Backdrop variants (fade)
export const backdropVariants: Variants = {
  initial: {
    opacity: 0,
  },
  animate: {
    opacity: 1,
  },
  exit: {
    opacity: 0,
  },
}

export const backdropTransition: Transition = transitions.fade

// Fade variants
export const fadeVariants: Variants = {
  initial: {
    opacity: 0,
  },
  animate: {
    opacity: 1,
  },
  exit: {
    opacity: 0,
  },
}

export const fadeTransition: Transition = transitions.fade

// Scale variants (for buttons, cards)
export const scaleVariants: Variants = {
  initial: {
    scale: 0.95,
    opacity: 0,
  },
  animate: {
    scale: 1,
    opacity: 1,
  },
  exit: {
    scale: 0.95,
    opacity: 0,
  },
}

export const scaleTransition: Transition = transitions.scale

// Stagger container for list items
export const staggerContainer: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1,
    },
  },
}

// Stagger item for list animations
export const staggerItem: Variants = {
  initial: {
    opacity: 0,
    y: 20,
  },
  animate: {
    opacity: 1,
    y: 0,
  },
  exit: {
    opacity: 0,
    y: -20,
  },
}

export const staggerTransition: Transition = transitions.stagger

// Button tap animation (for whileTap)
export const buttonTap = {
  scale: 0.98,
}

// Input focus animation
export const inputFocus = {
  scale: 1.02,
}



