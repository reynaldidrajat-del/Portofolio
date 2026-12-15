"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";
import { EASE } from "@/lib/motion";

/**
 * One place to define default motion behaviour: a single timing curve so
 * every section moves with the same personality. Reduced-motion handling
 * lives in `usePrefersReducedMotion`, which is hydration-safe.
 */
export default function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig transition={{ duration: 0.5, ease: EASE }}>
      {children}
    </MotionConfig>
  );
}
