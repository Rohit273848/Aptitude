import { Transition, Variants } from 'framer-motion';

export const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const EDITORIAL_TRANSITION: Transition = {
  duration: 0.58,
  ease: EDITORIAL_EASE
};

export const FAST_TRANSITION: Transition = {
  duration: 0.28,
  ease: EDITORIAL_EASE
};

export const SOFT_SPRING: Transition = {
  type: 'spring',
  stiffness: 260,
  damping: 28,
  mass: 0.85
};

export const SECTION_VIEWPORT = {
  once: true,
  amount: 0.16
} as const;

export const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.62, ease: EDITORIAL_EASE }
  }
};

export const maskLineVariants: Variants = {
  hidden: { y: '105%', opacity: 0 },
  visible: (delay = 0) => ({
    y: '0%',
    opacity: 1,
    transition: {
      duration: 0.72,
      delay,
      ease: EDITORIAL_EASE
    }
  })
};

export const staggerContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04
    }
  }
};

export const staggerItemVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: EDITORIAL_EASE }
  }
};
