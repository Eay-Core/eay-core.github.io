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
// Used strictly during the first-render decode/lock-in animation.
const SCRAMBLE_RAMP = ['0', '1', '/', '\\', '|', '+', '*', '#', '%', '@', '='];

// Mask values for sampled cells.
const CELL_EMPTY = 0;
const CELL_RIB = 1;
const CELL_LETTER = 2;

// First-render intro choreography duration (seconds).
const INTRO_DURATION = 2.1;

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
      ribBase: 0.16,
      ribBoost: 0.28,
      letterBase: 0.18,
      letterBoost: 0.28,
      ambientBase: 0.09,
      pointerGain: 0.36,
    };
  }

  if (theme === 'ascii') {
    return {
      accentRgb,
      inkRgb,
      ambientRgb,
      ribBase: 0.26,
      ribBoost: 0.42,
      letterBase: 0.3,
      letterBoost: 0.44,
      ambientBase: 0.12,
      pointerGain: 0.46,
    };
  }

  // Default Obsidian Dark: rich, unmistakable brand presence on the left side.
  return {
    accentRgb,
    inkRgb,
    ambientRgb,
    ribBase: 0.22,
    ribBoost: 0.38,
    letterBase: 0.24,
    letterBoost: 0.4,
    ambientBase: 0.085,
    pointerGain: 0.46,
  };
}

// Fast deterministic hash in [0, 1) per grid cell.
function cellHash(col: number, row: number): number {
  let n = Math.imul(col, 374761393) + Math.imul(row, 668265263);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

/** Smooth cubic ease-out for crisp decelerating motion. */
function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - (1 - c) * (1 - c) * (1 - c);
}

/**
 * Full-viewport fixed ASCII rendering of the official EAY hexagonal monogram
 * (`public/brand/eay-mark.svg`), anchored on the left side of desktop screens
 * so it stays fully visible beside the hero routing card.
 *
 * First render performs a radial shockwave + ASCII glyph decode lock-in,
 * then settles into calm breathing pulses, shimmer sweeps, and pointer wake.
 */
export function AsciiBrandBackdrop({ ribsPaths, letterPaths }: AsciiBrandBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const vignetteRef = useRef<HTMLDivElement>(null);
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
    let logoCx = 0;
    let logoCy = 0;
    let maxLogoDist = 1;
    let maxScreenDist = 1;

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

      // Adaptive cell pitch keeps the EAY monogram crisp across viewports.
      const fontSize = width < 640 ? 9.5 : width < 1280 ? 10.5 : 11.5;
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

      // Position monogram toward the left side on desktop so the entire mark
      // stays clear of the opaque AsciiRoutingField card on the right.
      const isDesktop = width >= 1024;
      const logoSize = isDesktop
        ? Math.min(width * 0.48, height * 0.78, 660)
        : Math.min(width * 0.86, height * 0.64, 520);

      logoCx = isDesktop ? Math.max(logoSize * 0.44, width * 0.23) : width * 0.5;
      logoCy = isDesktop ? height * 0.47 : height * 0.42;

      const offsetX = logoCx - logoSize * 0.5;
      const offsetY = logoCy - logoSize * 0.5;

      maxLogoDist = Math.max(1, logoSize * 0.52);
      maxScreenDist = Math.hypot(
        Math.max(logoCx, width - logoCx),
        Math.max(logoCy, height - logoCy)
      );

      // Align the ambient edge vignette with the shifted monogram center.
      if (vignetteRef.current) {
        const vx = ((logoCx / Math.max(1, width)) * 100).toFixed(1);
        const vy = ((logoCy / Math.max(1, height)) * 100).toFixed(1);
        vignetteRef.current.style.background = `radial-gradient(circle at ${vx}% ${vy}%, transparent 28%, color-mix(in srgb, var(--color-bg) 68%, transparent) 96%)`;
      }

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

            edgeDist[idx] = Math.hypot(px - logoCx, py - logoCy);
            hashArr[idx] = cellHash(c, r);
            normXArr[idx] = Math.max(0, Math.min(1, (px - offsetX) / Math.max(1, logoSize)));
            normYArr[idx] = Math.max(0, Math.min(1, (py - offsetY) / Math.max(1, logoSize)));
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

    const drawFrame = (timeSec: number, settled = false) => {
      const palette = paletteRef.current ?? readPalette(themeRef.current);
      ctx.clearRect(0, 0, width, height);

      // Intro materialization state (0 -> 1 over INTRO_DURATION).
      const introT = settled ? 1 : Math.min(1, timeSec / INTRO_DURATION);
      const introActive = introT < 1;

      // Shockwave expands smoothly across the entire screen on first render.
      const shockRadius = easeOutCubic(Math.min(1, timeSec / 1.15)) * maxScreenDist * 1.12;
      const shockFade = Math.max(0, 1 - Math.max(0, timeSec - 0.55) / 1.0);

      // Logo reveal frontier travels outward from hexagon center (faster + snappy).
      const decodeRadius = easeOutCubic(Math.min(1, timeSec / 1.35)) * maxLogoDist * 1.35;

      // Secondary ignition sweep gliding across E -> A -> Y once locked in.
      const igniteSweep = ((timeSec - 0.45) / 1.25) * 1.7 - 0.3;

      // Gentle vertical parallax drift tied to page scroll, keeping full hexagon framed.
      const driftPx = Math.sin(timeSec * 0.45) * 5 - Math.min(scrollOffset * 0.02, 26);
      const driftRows = Math.round(driftPx / cellH);

      // Smooth pointer interpolation.
      pointer.x += (pointer.targetX - pointer.x) * 0.16;
      pointer.y += (pointer.targetY - pointer.y) * 0.16;
      pointer.strength += ((pointer.targetX > -500 ? 1 : 0) - pointer.strength) * 0.08;

      // Steady-state ambient waves (seamlessly fade in after intro completes).
      const steadyGain = settled ? 1 : easeOutCubic(Math.max(0, (timeSec - 0.9) / 1.0));
      const pulsePhase = (timeSec * 0.24) % 1.35;
      const pulseRadius = pulsePhase * maxLogoDist * 1.2;
      const sweepPos = ((timeSec * 0.16) % 1.9) - 0.35;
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

          // Pointer proximity illumination.
          let pGlow = 0;
          if (pointer.strength > 0.01) {
            const pd = Math.hypot(drawX - pointer.x, drawY - pointer.y);
            if (pd < 190) {
              const t = 1 - pd / 190;
              pGlow = t * t * pointer.strength;
            }
          }

          if (kind === CELL_EMPTY) {
            const worldDist = Math.hypot(drawX - logoCx, drawY - logoCy);

            // First-render shockwave flash across the background field.
            let introWave = 0;
            if (introActive && shockFade > 0.01) {
              const sd = Math.abs(worldDist - shockRadius);
              if (sd < 72) {
                const sw = 1 - sd / 72;
                introWave = sw * sw * shockFade;
              }
            }

            if (introWave < 0.08 && pGlow < 0.06 && h < 0.62) continue;

            // Ambient field gently wakes behind the shockwave on first render.
            const ambientVisible = settled ? 1 : Math.max(0, Math.min(1, (shockRadius - worldDist + 100) / 140));
            const waveAmbient =
              0.5 + 0.5 * Math.sin(timeSec * 0.8 + c * 0.22 + r * 0.18 + h * 6.2831);
            const alpha =
              palette.ambientBase * (0.35 + 0.65 * waveAmbient) * ambientVisible +
              pGlow * palette.pointerGain * 0.6 +
              introWave * 0.52;

            if (alpha < 0.025) continue;

            let glyph = '·';
            if (introWave > 0.35) {
              glyph =
                SCRAMBLE_RAMP[
                  Math.floor(timeSec * 22 + h * SCRAMBLE_RAMP.length + c + r) % SCRAMBLE_RAMP.length
                ];
            } else if (pGlow > 0.45) {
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
              introWave > 0.25 || pGlow > 0.22
                ? `rgba(${palette.accentRgb}, ${Math.min(0.85, alpha).toFixed(3)})`
                : `rgba(${palette.ambientRgb}, ${alpha.toFixed(3)})`;
            ctx.fillText(glyph, drawX, drawY);
            continue;
          }

          // Active EAY monogram cell (hexagonal rib OR E-A-Y letter).
          const dist = edgeDist[sampleIdx];
          const nx = normXArr[sampleIdx];
          const ny = normYArr[sampleIdx];

          // Per-cell radial decode progress during first render.
          const cellRevealThreshold = dist + (h - 0.5) * 90;
          if (!settled && cellRevealThreshold > decodeRadius + 120) {
            continue;
          }

          // Decode state: 0 = fresh scrambling edge, 1 = fully locked crisp monogram.
          const lockProgress = settled
            ? 1
            : Math.max(0, Math.min(1, (decodeRadius + 120 - cellRevealThreshold) / 145));
          const isDecoding = lockProgress < 0.99;

          // Bright ignition flash right as each cell snaps into place.
          const snapFlash = isDecoding
            ? Math.sin(lockProgress * Math.PI) * 0.9
            : 0;

          // Secondary diagonal ignition sheen right after decode.
          let igniteGlow = 0;
          if (introActive && igniteSweep > -0.25 && igniteSweep < 1.6) {
            const ig = nx * 0.72 + ny * 0.48;
            const igDelta = Math.abs(ig - igniteSweep);
            igniteGlow = Math.max(0, 1 - igDelta / 0.18);
          }

          // Steady radial pulse ring + diagonal sheen wave.
          const ringDelta = Math.abs(dist - pulseRadius);
          const ringGlow = Math.max(0, 1 - ringDelta / 78) * steadyGain;
          const ringEnergy = ringGlow * ringGlow;

          const diag = nx * 0.72 + ny * 0.48;
          const sheenDelta = Math.abs(diag - sweepPos);
          const sheenEnergy = Math.max(0, 1 - sheenDelta / 0.14) * steadyGain;

          // Gentle per-cell shimmer so settled characters feel alive.
          const twinkle = 0.5 + 0.5 * Math.sin(timeSec * (1.2 + h * 2.1) + h * 31.4);
          const shimmerStep = twinkle > 0.9 ? 1 : twinkle < 0.08 ? -1 : 0;

          const energy = Math.min(
            1,
            0.22 +
              breath * 0.12 +
              ringEnergy * 0.72 +
              sheenEnergy * 0.58 +
              igniteGlow * 0.75 +
              snapFlash * 0.8 +
              pGlow * 0.95
          );

          let glyph: string;
          if (isDecoding && lockProgress < 0.76) {
            // Matrix/ASCII decode lock-in scramble.
            const sIdx =
              Math.floor(timeSec * 24 + h * SCRAMBLE_RAMP.length + c * 0.7 + r * 0.4) %
              SCRAMBLE_RAMP.length;
            glyph = SCRAMBLE_RAMP[sIdx];
          } else if (kind === CELL_RIB) {
            const rampIdx = Math.max(
              0,
              Math.min(
                RIBS_RAMP.length - 1,
                Math.round(energy * (RIBS_RAMP.length - 1) + shimmerStep * 0.6)
              )
            );
            glyph = RIBS_RAMP[rampIdx];
          } else {
            const rampIdx = Math.max(
              0,
              Math.min(
                LETTER_RAMP.length - 1,
                Math.round(energy * (LETTER_RAMP.length - 1) + shimmerStep * 0.5)
              )
            );
            glyph = LETTER_RAMP[rampIdx];
          }

          if (kind === CELL_RIB) {
            const alpha = Math.min(
              0.96,
              (palette.ribBase + energy * palette.ribBoost + pGlow * palette.pointerGain) *
                Math.max(0.28, lockProgress) +
                snapFlash * 0.25
            );
            ctx.fillStyle = `rgba(${palette.accentRgb}, ${alpha.toFixed(3)})`;
            ctx.fillText(glyph, drawX, drawY);
          } else {
            const alpha = Math.min(
              0.98,
              (palette.letterBase + energy * palette.letterBoost + pGlow * palette.pointerGain) *
                Math.max(0.32, lockProgress) +
                snapFlash * 0.25
            );
            const useAccent =
              isDecoding ||
              igniteGlow > 0.55 ||
              pGlow > 0.52 ||
              ringEnergy > 0.82 ||
              sheenEnergy > 0.86;
            ctx.fillStyle = useAccent
              ? `rgba(${palette.accentRgb}, ${alpha.toFixed(3)})`
              : `rgba(${palette.inkRgb}, ${alpha.toFixed(3)})`;
            ctx.fillText(glyph, drawX, drawY);
          }
        }
      }
    };

    buildGrid();
    drawFrame(reducedMotion ? INTRO_DURATION : 0, reducedMotion);
    redrawRef.current = () => {
      if (reducedMotion) {
        drawFrame(INTRO_DURATION, true);
      }
    };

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
      if (reducedMotion) drawFrame(INTRO_DURATION, true);
    };
    let resizeRaf = 0;
    const startTime = performance.now();

    const onResize = () => {
      window.cancelAnimationFrame(resizeRaf);
      resizeRaf = window.requestAnimationFrame(() => {
        buildGrid();
        drawFrame(
          reducedMotion ? INTRO_DURATION : (performance.now() - startTime) * 0.001,
          reducedMotion
        );
      });
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    // If user prefers reduced motion, keep crisp settled static frame only.
    if (reducedMotion) {
      return () => {
        redrawRef.current = null;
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

    const tick = (now: number) => {
      if (!document.hidden && now - lastDraw >= frameInterval) {
        lastDraw = now;
        drawFrame((now - startTime) * 0.001, false);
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
      {/* Dynamic edge vignette updated to match the left-anchored monogram */}
      <div
        ref={vignetteRef}
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 23% 47%, transparent 28%, color-mix(in srgb, var(--color-bg) 68%, transparent) 96%)',
        }}
      />
    </div>
  );
}
