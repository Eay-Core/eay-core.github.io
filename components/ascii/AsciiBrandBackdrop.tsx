'use client';

import { useEffect, useRef } from 'react';
import { useSiteTheme } from '@/components/theme/ThemeProvider';

interface AsciiBrandBackdropProps {
  ribsPaths: string[];
  letterPaths: string[];
}

// Crisp density ramps ordered light -> dense.
const RIBS_RAMP = ['·', ':', '-', '=', '+', '*', '#'];
const LETTER_RAMP = [':', '=', '+', '*', '#', '%', '@'];
const AMBIENT_RAMP = [' ', ' ', ' ', '·', ':', '.', '+'];

// Mask values for sampled cells.
const CELL_EMPTY = 0;
const CELL_RIB = 1;
const CELL_LETTER = 2;

interface Palette {
  accentRgb: string;
  inkRgb: string;
  ambientRgb: string;
  ribBase: number;
  ribBoost: number;
  letterBase: number;
  letterBoost: number;
  ambientBase: number;
  pointerGain: number;
}

function parseColorToRgb(input: string, fallback: string): string {
  const value = input.trim();
  if (value.startsWith('#')) {
    const hex = value.slice(1);
    const full =
      hex.length === 3
        ? hex
            .split('')
            .map((ch) => ch + ch)
            .join('')
        : hex;
    if (full.length === 6) {
      const r = parseInt(full.slice(0, 2), 16);
      const g = parseInt(full.slice(2, 4), 16);
      const b = parseInt(full.slice(4, 6), 16);
      if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
        return `${r}, ${g}, ${b}`;
      }
    }
  }
  const rgbMatch = value.match(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgbMatch) {
    return `${rgbMatch[1]}, ${rgbMatch[2]}, ${rgbMatch[3]}`;
  }
  return fallback;
}

function readPalette(theme: 'dark' | 'light' | 'ascii'): Palette {
  const styles = window.getComputedStyle(document.documentElement);
  const accentRgb = parseColorToRgb(styles.getPropertyValue('--color-accent'), '224, 164, 88');
  const inkRgb = parseColorToRgb(styles.getPropertyValue('--color-ink'), '241, 239, 233');
  const ambientRgb = parseColorToRgb(styles.getPropertyValue('--color-faint'), '103, 109, 126');

  if (theme === 'light') {
    return {
      accentRgb,
      inkRgb,
      ambientRgb,
      ribBase: 0.14,
      ribBoost: 0.24,
      letterBase: 0.16,
      letterBoost: 0.26,
      ambientBase: 0.09,
      pointerGain: 0.34,
    };
  }

  if (theme === 'ascii') {
    return {
      accentRgb,
      inkRgb,
      ambientRgb,
      ribBase: 0.22,
      ribBoost: 0.38,
      letterBase: 0.28,
      letterBoost: 0.42,
      ambientBase: 0.11,
      pointerGain: 0.44,
    };
  }

  // Default Obsidian Dark: clearly readable ASCII brand sculpture without competing with UI text.
  return {
    accentRgb,
    inkRgb,
    ambientRgb,
    ribBase: 0.18,
    ribBoost: 0.34,
    letterBase: 0.22,
    letterBoost: 0.36,
    ambientBase: 0.075,
    pointerGain: 0.42,
  };
}

// Fast deterministic hash in [0, 1) per grid cell.
function cellHash(col: number, row: number): number {
  let n = Math.imul(col, 374761393) + Math.imul(row, 668265263);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

/**
 * Full-viewport fixed ASCII rendering of the official EAY hexagonal monogram
 * (`public/brand/eay-mark.svg`) with radial pulse waves, diagonal shimmer sweep,
 * pointer illumination, and subtle scroll drift.
 */
export function AsciiBrandBackdrop({ ribsPaths, letterPaths }: AsciiBrandBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useSiteTheme();
  const themeRef = useRef(theme);
  const paletteRef = useRef<Palette | null>(null);
  const redrawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    themeRef.current = theme;
    paletteRef.current = readPalette(theme);
    redrawRef.current?.();
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    paletteRef.current = readPalette(themeRef.current);

    // Pre-compile exact EAY monogram Path2D objects once.
    const ribPathObjects = ribsPaths.map((d) => new Path2D(d));
    const letterPathObjects = letterPaths.map((d) => new Path2D(d));

    // Offscreen mask canvas sampled whenever viewport resizes.
    const maskCanvas = document.createElement('canvas');
    const maskCtx = maskCanvas.getContext('2d', { willReadFrequently: true });

    let width = 0;
    let height = 0;
    let dpr = 1;
    let cellW = 11;
    let cellH = 14;
    let cols = 0;
    let rows = 0;
    let mask = new Uint8Array(0);
    let edgeDist = new Float32Array(0);
    let hashArr = new Float32Array(0);
    let normXArr = new Float32Array(0);
    let normYArr = new Float32Array(0);
    let maxLogoDist = 1;

    // Smoothed pointer state in CSS pixels (offscreen when inactive).
    const pointer = { x: -9999, y: -9999, targetX: -9999, targetY: -9999, strength: 0 };
    let scrollOffset = window.scrollY || 0;

    const buildGrid = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);

      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Adaptive cell pitch keeps the EAY monogram crisp on both phones and 4K displays.
      const fontSize = width < 640 ? 9.5 : width < 1280 ? 11 : 12;
      cellW = Math.round(fontSize * 0.84 * 10) / 10;
      cellH = Math.round(fontSize * 1.18 * 10) / 10;
      cols = Math.ceil(width / cellW) + 1;
      rows = Math.ceil(height / cellH) + 1;

      const total = cols * rows;
      mask = new Uint8Array(total);
      edgeDist = new Float32Array(total);
      hashArr = new Float32Array(total);
      normXArr = new Float32Array(total);
      normYArr = new Float32Array(total);

      // Render EAY monogram into mask canvas (R channel = ribs, G channel = letters).
      const logoSize = Math.min(width * 0.84, height * 0.78, 780);
      const offsetX = (width - logoSize) * 0.5;
      const offsetY = (height - logoSize) * 0.5;

      maxLogoDist = Math.max(1, logoSize * 0.52);

      if (maskCtx) {
        maskCanvas.width = cols;
        maskCanvas.height = rows;
        maskCtx.clearRect(0, 0, cols, rows);

        // Scale SVG viewBox (0..100) into grid coordinates.
        const sx = logoSize / (100 * cellW);
        const sy = logoSize / (100 * cellH);
        const tx = offsetX / cellW;
        const ty = offsetY / cellH;

        maskCtx.save();
        maskCtx.setTransform(sx, 0, 0, sy, tx, ty);

        // Pass 1: Hexagonal ribs in Red channel.
        maskCtx.fillStyle = 'rgb(255, 0, 0)';
        for (const p of ribPathObjects) {
          maskCtx.fill(p, 'evenodd');
        }

        // Pass 2: E-A-Y monogram letters in Green channel.
        maskCtx.globalCompositeOperation = 'lighter';
        maskCtx.fillStyle = 'rgb(0, 255, 0)';
        for (const p of letterPathObjects) {
          maskCtx.fill(p, 'evenodd');
        }
        maskCtx.restore();

        const img = maskCtx.getImageData(0, 0, cols, rows).data;
        for (let r = 0; r < rows; r++) {
          const py = r * cellH;
          for (let c = 0; c < cols; c++) {
            const idx = r * cols + c;
            const px = c * cellW;
            const o = idx * 4;
            const red = img[o];
            const green = img[o + 1];

            // Letters take visual precedence if any edge anti-aliases into both.
            if (green > 90) {
              mask[idx] = CELL_LETTER;
            } else if (red > 90) {
              mask[idx] = CELL_RIB;
            } else {
              mask[idx] = CELL_EMPTY;
            }

            const dx = px - width * 0.5;
            const dy = py - height * 0.5;
            edgeDist[idx] = Math.hypot(dx, dy);
            hashArr[idx] = cellHash(c, r);
            normXArr[idx] = c / Math.max(1, cols - 1);
            normYArr[idx] = r / Math.max(1, rows - 1);
          }
        }
      }

      const resolvedMono =
        window.getComputedStyle(document.documentElement).getPropertyValue('--font-geist-mono').trim() ||
        'ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.font = `500 ${fontSize}px ${resolvedMono}, ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
    };

    const drawFrame = (timeSec: number) => {
      const palette = paletteRef.current ?? readPalette(themeRef.current);
      ctx.clearRect(0, 0, width, height);

      // Gentle vertical parallax drift tied to page scroll, keeping full hexagon framed.
      const driftPx = Math.sin(timeSec * 0.45) * 6 - Math.min(scrollOffset * 0.02, 28);
      const driftRows = Math.round(driftPx / cellH);

      // Smooth pointer interpolation.
      pointer.x += (pointer.targetX - pointer.x) * 0.16;
      pointer.y += (pointer.targetY - pointer.y) * 0.16;
      pointer.strength += ((pointer.targetX > -500 ? 1 : 0) - pointer.strength) * 0.08;

      // Wave 1: Radial pulse traveling outward from hexagon center every ~4.6s.
      const pulsePhase = (timeSec * 0.24) % 1.35;
      const pulseRadius = pulsePhase * maxLogoDist * 1.18;

      // Wave 2: Diagonal specular shimmer sweeping top-left -> bottom-right every ~7s.
      const sweepPos = ((timeSec * 0.16) % 1.9) - 0.35;

      // Subtle breathing scale intensity.
      const breath = 0.5 + 0.5 * Math.sin(timeSec * 0.9);

      for (let r = 0; r < rows; r++) {
        const srcRow = r - driftRows;
        const drawY = r * cellH + cellH * 0.5;
        const inLogoBounds = srcRow >= 0 && srcRow < rows;

        for (let c = 0; c < cols; c++) {
          const drawX = c * cellW + cellW * 0.5;
          const idx = r * cols + c;
          const sampleIdx = inLogoBounds ? srcRow * cols + c : -1;
          const kind = sampleIdx >= 0 ? mask[sampleIdx] : CELL_EMPTY;
          const h = hashArr[idx];

          // Pointer proximity illumination (desktop / touch hover).
          let pGlow = 0;
          if (pointer.strength > 0.01) {
            const pd = Math.hypot(drawX - pointer.x, drawY - pointer.y);
            if (pd < 180) {
              const t = 1 - pd / 180;
              pGlow = t * t * pointer.strength;
            }
          }

          if (kind === CELL_EMPTY) {
            // Subtle living ambient field outside the monogram (never cluttered).
            if (pGlow < 0.06 && h < 0.62) continue;

            const waveAmbient =
              0.5 + 0.5 * Math.sin(timeSec * 0.8 + c * 0.22 + r * 0.18 + h * 6.2831);
            const alpha =
              palette.ambientBase * (0.35 + 0.65 * waveAmbient) +
              pGlow * palette.pointerGain * 0.6;

            if (alpha < 0.025) continue;

            let glyph = '·';
            if (pGlow > 0.45) {
              glyph = '+';
            } else if (pGlow > 0.2) {
              glyph = ':';
            } else {
              const aIdx = Math.min(
                AMBIENT_RAMP.length - 1,
                Math.floor(h * AMBIENT_RAMP.length + (waveAmbient > 0.88 ? 1 : 0))
              );
              glyph = AMBIENT_RAMP[aIdx];
            }
            if (glyph === ' ') continue;

            ctx.fillStyle =
              pGlow > 0.22
                ? `rgba(${palette.accentRgb}, ${alpha.toFixed(3)})`
                : `rgba(${palette.ambientRgb}, ${alpha.toFixed(3)})`;
            ctx.fillText(glyph, drawX, drawY);
            continue;
          }

          // Active EAY monogram cell (hexagonal rib OR E-A-Y letter).
          const dist = edgeDist[sampleIdx];
          const nx = normXArr[sampleIdx];
          const ny = normYArr[sampleIdx];

          // Radial pulse ring intensity.
          const ringDelta = Math.abs(dist - pulseRadius);
          const ringGlow = Math.max(0, 1 - ringDelta / 78);
          const ringEnergy = ringGlow * ringGlow;

          // Diagonal sheen wave intensity.
          const diag = nx * 0.72 + ny * 0.48;
          const sheenDelta = Math.abs(diag - sweepPos);
          const sheenEnergy = Math.max(0, 1 - sheenDelta / 0.14);

          // Gentle per-cell shimmer so characters feel alive like a precision CRT sculpture.
          const twinkle = 0.5 + 0.5 * Math.sin(timeSec * (1.2 + h * 2.1) + h * 31.4);
          const shimmerStep = twinkle > 0.9 ? 1 : twinkle < 0.08 ? -1 : 0;

          const energy = Math.min(
            1,
            0.2 + breath * 0.12 + ringEnergy * 0.72 + sheenEnergy * 0.58 + pGlow * 0.95
          );

          if (kind === CELL_RIB) {
            const rampIdx = Math.max(
              0,
              Math.min(
                RIBS_RAMP.length - 1,
                Math.round(energy * (RIBS_RAMP.length - 1) + shimmerStep * 0.6)
              )
            );
            const alpha = Math.min(
              0.92,
              palette.ribBase + energy * palette.ribBoost + pGlow * palette.pointerGain
            );
            ctx.fillStyle = `rgba(${palette.accentRgb}, ${alpha.toFixed(3)})`;
            ctx.fillText(RIBS_RAMP[rampIdx], drawX, drawY);
          } else {
            // CELL_LETTER: E, A, Y in bone/charcoal ink; softly warms toward amber at peak pulse/pointer.
            const rampIdx = Math.max(
              0,
              Math.min(
                LETTER_RAMP.length - 1,
                Math.round(energy * (LETTER_RAMP.length - 1) + shimmerStep * 0.5)
              )
            );
            const alpha = Math.min(
              0.95,
              palette.letterBase + energy * palette.letterBoost + pGlow * palette.pointerGain
            );
            const useAccent = pGlow > 0.55 || ringEnergy > 0.85 || sheenEnergy > 0.88;
            ctx.fillStyle = useAccent
              ? `rgba(${palette.accentRgb}, ${alpha.toFixed(3)})`
              : `rgba(${palette.inkRgb}, ${alpha.toFixed(3)})`;
            ctx.fillText(LETTER_RAMP[rampIdx], drawX, drawY);
          }
        }
      }
    };

    buildGrid();
    drawFrame(0);
    redrawRef.current = () => drawFrame(0);

    // Subtle pointer & scroll listeners (passive so scrolling stays silky).
    const onPointerMove = (e: PointerEvent) => {
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
    };
    const onPointerLeave = () => {
      pointer.targetX = -9999;
      pointer.targetY = -9999;
    };
    const onScroll = () => {
      scrollOffset = window.scrollY || 0;
      if (reducedMotion) drawFrame(0);
    };
    let resizeRaf = 0;
    const onResize = () => {
      window.cancelAnimationFrame(resizeRaf);
      resizeRaf = window.requestAnimationFrame(() => {
        buildGrid();
        drawFrame(performance.now() * 0.001);
      });
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    // If user prefers reduced motion, keep crisp static frame only.
    if (reducedMotion) {
      return () => {
        window.cancelAnimationFrame(resizeRaf);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerleave', onPointerLeave);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onResize);
      };
    }

    // Throttled ~30 FPS animation loop; pauses automatically when tab is hidden.
    let rafId = 0;
    let lastDraw = 0;
    const frameInterval = 1000 / 30;
    const startTime = performance.now();

    const tick = (now: number) => {
      if (!document.hidden && now - lastDraw >= frameInterval) {
        lastDraw = now;
        drawFrame((now - startTime) * 0.001);
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      redrawRef.current = null;
      window.cancelAnimationFrame(rafId);
      window.cancelAnimationFrame(resizeRaf);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [ribsPaths, letterPaths]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
      {/* Gentle edge vignette so the giant ASCII brand logo anchors cleanly in the viewport */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, transparent 32%, color-mix(in srgb, var(--color-bg) 72%, transparent) 100%)',
        }}
      />
    </div>
  );
}
