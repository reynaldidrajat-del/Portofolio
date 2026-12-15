import type { Transition, Variants } from "framer-motion";

/** Shared easing so every section moves with the same personality. */
export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Calm spring for layout + hover transitions. */
export const springSoft: Transition = {
  type: "spring",
  stiffness: 240,
  damping: 28,
  mass: 0.9,
};

/** Faster spring for small UI feedback (pills, dots, arrows). */
export const springSnap: Transition = {
  type: "spring",
  stiffness: 480,
  damping: 36,
};

export const staggerContainer: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.07, delayChildren: 0.04 },
  },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: EASE },
  },
};
