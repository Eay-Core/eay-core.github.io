'use client';

import { useEffect, useRef } from 'react';
import { useSiteTheme } from '@/components/theme/ThemeProvider';

const RIB_RAMP = '·:-=+*';
const LETTER_RAMP = '=+*#%@';
const SCRAMBLE = '01/\\|+*#%@=';
const MASK = 512;
const FRAME_MS = 1000 / 30;
const INTRO_SECONDS = 2.2;

// Depth of each layer in logo widths: the letters stand in front of the ribs.
const LETTER_FRONT = 0.07;
const LETTER_SIDES = [0.05, 0.03];
const RIB_DEPTH = -0.03;
const CAMERA = 2.4;

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n));
const easeOut = (n: number) => 1 - (1 - clamp(n)) ** 3;

/** Stable random value per cell, so the dust does not flicker. */
function noise(col: number, row: number) {
  let n = Math.imul(col, 374761393) + Math.imul(row, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

/** Coverage of the ribs and of the letters, sampled from the real brand SVG paths. */
function bakeMask(ribsPaths: string[], letterPaths: string[]) {
  const ribs = new Uint8Array(MASK * MASK);
  const letters = new Uint8Array(MASK * MASK);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = MASK;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (ctx) {
    ctx.scale(MASK / 100, MASK / 100);
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#f00';
    for (const d of ribsPaths) ctx.fill(new Path2D(d), 'evenodd');
    ctx.fillStyle = '#0f0';
    for (const d of letterPaths) ctx.fill(new Path2D(d), 'evenodd');
    const pixels = ctx.getImageData(0, 0, MASK, MASK).data;
    for (let i = 0; i < ribs.length; i++) {
      ribs[i] = pixels[i * 4];
      letters[i] = pixels[i * 4 + 1];
    }
  }
  return { ribs, letters };
}

/**
 * The EAY monogram as a living ASCII sculpture behind the page.
 *
 * It decodes itself on load, then turns slowly in 3D and leans toward the pointer. Scrolling
 * into the page makes it grow and dim so text stays readable; it returns for the closing section.
 * With reduced motion it is a still image that only dims.
 */
export function AsciiMonogram({
  ribsPaths,
  letterPaths,
}: {
  ribsPaths: string[];
  letterPaths: string[];
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paletteRef = useRef({ accent: '', ink: '', light: false });
  const redrawRef = useRef<() => void>(() => {});
  const { theme } = useSiteTheme();

  useEffect(() => {
    const styles = getComputedStyle(document.documentElement);
    paletteRef.current = {
      accent: styles.getPropertyValue('--color-accent').trim(),
      ink: styles.getPropertyValue('--color-ink').trim(),
      light: theme === 'light',
    };
    redrawRef.current();
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const { ribs, letters } = bakeMask(ribsPaths, letterPaths);
    const pointer = { x: 0, y: 0, glow: 0, tiltX: 0, tiltY: 0, inside: false };

    let width = 0;
    let height = 0;
    let cellW = 0;
    let cellH = 0;
    let scroll = window.scrollY;
    let surge = 0;

    const measure = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      const fontSize = width < 640 ? 6.5 : 8;
      cellW = fontSize * 0.76;
      cellH = fontSize * 1.06;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `600 ${fontSize}px ${getComputedStyle(canvas).fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
    };

    /** Where the sculpture stands, how big it is and how visible, for the current scroll. */
    const stage = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - height);
      const intoPage = smooth(scroll / (height * 0.85));
      const atEnd = smooth(1 - (maxScroll - scroll) / (height * 0.75));
      const wide = width >= 1024;
      const base = wide
        ? Math.min(width * 0.5, height * 0.8, 760)
        : Math.min(width * 0.84, height * 0.36, 460);
      const side = wide ? width / 2 + Math.min(width, 1152) * 0.27 : width / 2;
      // Clear of the 64px navbar, even on short laptop screens.
      const heroY = wide ? 64 + base * 0.5 : height * 0.265;
      const { light } = paletteRef.current;
      const quiet = light ? 0.08 : 0.09;
      const growth = still ? 1 : wide ? 1.9 : 2.2;
      return {
        size: base * mix(mix(1, growth, intoPage), 1, atEnd),
        x: mix(mix(side, width / 2, intoPage), side, atEnd),
        y: mix(mix(heroY, height * 0.5, intoPage), height * (wide ? 0.46 : 0.5), atEnd),
        presence: mix(mix(1, quiet, intoPage), wide ? 0.95 : quiet * 1.6, atEnd),
      };
    };

    const draw = (time: number) => {
      const { accent, ink, light } = paletteRef.current;
      ctx.clearRect(0, 0, width, height);

      scroll += (window.scrollY - scroll) * (still ? 1 : 0.14);
      surge *= 0.92;
      pointer.glow += ((pointer.inside ? 1 : 0) - pointer.glow) * 0.08;
      const aimX = pointer.inside ? pointer.x / width - 0.5 : 0;
      const aimY = pointer.inside ? pointer.y / height - 0.5 : 0;
      pointer.tiltX += (aimX - pointer.tiltX) * 0.05;
      pointer.tiltY += (aimY - pointer.tiltY) * 0.05;

      const { size: fullSize, x: centerX, y, presence } = stage();
      const size = fullSize * mix(0.86, 1, easeOut(time / 1.6));
      const centerY = y + Math.sin(time * 0.5) * 5;

      const yaw = still ? -0.3 : Math.sin(time * 0.42 - 0.8) * 0.4 + pointer.tiltX * 0.6;
      const pitch = still ? 0.12 : Math.sin(time * 0.31) * 0.14 - pointer.tiltY * 0.45;
      const sinY = Math.sin(yaw);
      const cosY = Math.cos(yaw);
      const sinP = Math.sin(pitch);
      const cosP = Math.cos(pitch);
      // Axes of the rotated logo plane (right, down, toward the viewer).
      const ax = cosY, ay = sinP * sinY, az = -cosP * sinY;
      const by = cosP, bz = sinP;
      const nx = sinY, ny = -sinP * cosY, nz = cosP * cosY;

      const intro = time / INTRO_SECONDS;
      const shock = easeOut(time / 1.5) * 1.3;
      const shockFade = clamp(1 - (time - 0.5) / 1.1);
      const alive = still ? 0 : smooth((time - 1.2) / 1);
      const pulse = ((time * 0.2) % 1.5) * 0.75;
      const sweep = ((time * 0.15) % 1.8) - 0.4;

      const reach = size * 0.72;
      const firstCol = Math.max(0, Math.floor((centerX - reach) / cellW));
      const lastCol = Math.min(Math.ceil(width / cellW), Math.ceil((centerX + reach) / cellW));
      const firstRow = Math.max(0, Math.floor((centerY - reach) / cellH));
      const lastRow = Math.min(Math.ceil(height / cellH), Math.ceil((centerY + reach) / cellH));

      let color = '';
      const put = (char: string, x: number, yy: number, nextColor: string, alpha: number) => {
        if (alpha < 0.015) return;
        if (nextColor !== color) ctx.fillStyle = color = nextColor;
        ctx.globalAlpha = Math.min(1, alpha);
        ctx.fillText(char, x, yy);
      };

      for (let row = firstRow; row < lastRow; row++) {
        const drawY = (row + 0.5) * cellH;
        const sy = (drawY - centerY) / size;
        for (let col = firstCol; col < lastCol; col++) {
          const drawX = (col + 0.5) * cellW;
          const sx = (drawX - centerX) / size;
          const dist = Math.hypot(sx, sy);
          const seed = noise(col, row);

          // Invert the perspective: the logo point under this cell is (u, v) + depth * (du, dv).
          const m11 = CAMERA * ax + sx * az;
          const m12 = sx * bz;
          const m21 = CAMERA * ay + sy * az;
          const m22 = CAMERA * by + sy * bz;
          const det = m11 * m22 - m12 * m21;
          const r1 = sx * CAMERA;
          const r2 = sy * CAMERA;
          const u = (r1 * m22 - r2 * m12) / det + 0.5;
          const v = (r2 * m11 - r1 * m21) / det + 0.5;
          const d1 = -(CAMERA * nx + sx * nz);
          const d2 = -(CAMERA * ny + sy * nz);
          const du = (d1 * m22 - d2 * m12) / det;
          const dv = (d2 * m11 - d1 * m21) / det;
          const at = (depth: number) => {
            const mx = ((u + du * depth) * MASK) | 0;
            const my = ((v + dv * depth) * MASK) | 0;
            return mx >= 0 && my >= 0 && mx < MASK && my < MASK ? my * MASK + mx : -1;
          };

          let near = 0;
          if (pointer.glow > 0.01) {
            const away = Math.hypot(drawX - pointer.x, drawY - pointer.y) / 200;
            if (away < 1) near = (1 - away) ** 2 * pointer.glow;
          }

          const front = at(LETTER_FRONT);
          const isLetter = front >= 0 && letters[front] > 140;
          const isSide =
            !isLetter &&
            LETTER_SIDES.some((depth) => {
              const i = at(depth);
              return i >= 0 && letters[i] > 140;
            });
          const back = at(RIB_DEPTH);
          const isRib = !isLetter && !isSide && back >= 0 && ribs[back] > 140 && letters[back] < 60;

          if (!isLetter && !isSide && !isRib) {
            // Dust around the sculpture, lit by the opening shockwave and by the pointer.
            const wave = still ? 0 : clamp(1 - Math.abs(dist - shock) / 0.09) ** 2 * shockFade;
            if (seed < 0.8 && wave < 0.1 && near < 0.12) continue;
            const falloff = clamp(1 - (dist - 0.4) / 0.32) * clamp((shock - dist) * 6);
            const drift = 0.5 + 0.5 * Math.sin(time * 0.8 + seed * 40);
            const alpha = (0.2 * drift * (seed > 0.8 ? 1 : 0) + near * 0.35) * falloff + wave * 0.4;
            const char = wave > 0.4 ? SCRAMBLE[((time * 20 + seed * 97) | 0) % SCRAMBLE.length] : near > 0.4 ? '+' : '·';
            put(char, drawX, drawY, accent, alpha * presence);
            continue;
          }

          // Decode from the centre outward: scrambled first, then locked into place.
          const lock = still ? 1 : clamp((intro * 1.5 - dist - seed * 0.18) / 0.22);
          if (lock <= 0) continue;
          const flash = lock < 1 ? Math.sin(lock * Math.PI) : 0;

          const ring = clamp(1 - Math.abs(dist - pulse) / 0.12) ** 2 * alive;
          const sheen = clamp(1 - Math.abs(u * 0.72 + v * 0.48 - sweep) / 0.15) * alive;
          const breath = 0.5 + 0.5 * Math.sin(time * 0.9 + (u + v) * 3);
          const twinkle = Math.sin(time * (1.2 + seed * 2) + seed * 31) > 0.93 ? 0.2 : 0;
          const energy = clamp(
            (light ? 0.45 : 0.34) + breath * 0.14 + ring * 0.5 + sheen * 0.45 + surge * 0.3 + flash * 0.6 + near * 0.8 + twinkle,
          );

          const ramp = isLetter ? LETTER_RAMP : RIB_RAMP;
          const char =
            lock < 0.75
              ? SCRAMBLE[((time * 22 + seed * 97) | 0) % SCRAMBLE.length]
              : ramp[Math.round(energy * (ramp.length - 1))];
          // Thin characters wash out on a light page, so they start stronger there.
          const base = isSide ? 0.16 : (isLetter ? 0.66 : 0.42) + (light ? 0.2 : 0);
          put(
            char,
            drawX,
            drawY,
            isLetter && lock >= 1 && near < 0.55 ? ink : accent,
            (base + energy * (isSide ? 0.2 : 0.5)) * lock * presence,
          );
        }
      }
      ctx.globalAlpha = 1;
    };

    // Reduced motion draws one settled frame, again only when the page scrolls or resizes.
    const drawStill = () => still && draw(INTRO_SECONDS * 4);

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.inside = true;
    };
    const onPointerLeave = () => {
      pointer.inside = false;
    };
    let lastScroll = window.scrollY;
    const onScroll = () => {
      surge = Math.min(1, surge + Math.abs(window.scrollY - lastScroll) / 900);
      lastScroll = window.scrollY;
      drawStill();
    };
    const onResize = () => {
      measure();
      drawStill();
    };

    measure();
    redrawRef.current = drawStill;
    drawStill();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    let frame = 0;
    if (!still) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onPointerLeave);
      let start = 0;
      let last = 0;
      const loop = (now: number) => {
        frame = requestAnimationFrame(loop);
        if (now - last < FRAME_MS - 2) return;
        last = now;
        start ||= now;
        draw((now - start) / 1000);
      };
      frame = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(frame);
      redrawRef.current = () => {};
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [ribsPaths, letterPaths]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full select-none font-mono"
    />
  );
}
