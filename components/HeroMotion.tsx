'use client';

import { useRef } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

/**
 * Ambient pointer-tracking spotlight that softly washes the hero background without
 * triggering React re-renders (pure MotionValues).
 */
export function HeroSpotlight({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const rawX = useMotionValue(50);
  const rawY = useMotionValue(35);
  const opacity = useMotionValue(0);

  const x = useSpring(rawX, { stiffness: 120, damping: 24 });
  const y = useSpring(rawY, { stiffness: 120, damping: 24 });
  const alpha = useSpring(opacity, { stiffness: 90, damping: 22 });

  const background = useMotionTemplate`radial-gradient(560px circle at ${x}% ${y}%, color-mix(in srgb, var(--color-accent) 11%, transparent), transparent 68%)`;

  return (
    <section
      ref={ref}
      id="top"
      onPointerMove={(e) => {
        const rect = ref.current?.getBoundingClientRect();
        if (!rect || rect.width === 0 || rect.height === 0) return;
        rawX.set(((e.clientX - rect.left) / rect.width) * 100);
        rawY.set(((e.clientY - rect.top) / rect.height) * 100);
        opacity.set(1);
      }}
      onPointerLeave={() => opacity.set(0)}
      className="relative overflow-x-clip"
    >
      <motion.div
        aria-hidden="true"
        style={{ background, opacity: alpha }}
        className="pointer-events-none absolute inset-0"
      />
      <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 md:pb-20 md:pt-16">
        {children}
      </div>
    </section>
  );
}

/**
 * Subtle scroll-linked parallax lift & gentle settle for the hero routing stage.
 */
export function HeroParallaxStage({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [14, -26]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.985, 1, 0.975]);

  return (
    <div ref={ref} className="min-w-0">
      <motion.div style={{ y, scale }} className="will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}
