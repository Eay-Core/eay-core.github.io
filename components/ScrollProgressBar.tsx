'use client';

import { motion, useScroll, useSpring } from 'motion/react';

/**
 * Whisper-thin amber scroll progress line docked along the bottom edge of the sticky navbar.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-gradient-to-r from-accent/40 via-accent to-accent/70"
    />
  );
}
