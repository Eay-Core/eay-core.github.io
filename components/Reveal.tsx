'use client';

import { motion } from 'motion/react';

const EXPO_OUT = [0.16, 1, 0.3, 1] as const;

/**
 * Calm, GPU-composited reveal wrapper. Uses a low viewport threshold (`amount: "some"`)
 * so tall sections never stall invisible on small screens or hash jumps.
 */
export function Reveal({
  children,
  delay = 0,
  immediate = false,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  immediate?: boolean;
  className?: string;
}) {
  if (immediate) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay, ease: EXPO_OUT }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.6, delay, ease: EXPO_OUT }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
