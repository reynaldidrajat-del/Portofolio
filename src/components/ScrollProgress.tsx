"use client";

import { motion, useScroll } from "framer-motion";
import styles from "./Portfolio.module.css";

export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: scrollYProgress }}
      className={styles.readingProgress}
    />
  );
}
