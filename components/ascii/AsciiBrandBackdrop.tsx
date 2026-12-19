'use client';

import { useEffect, useRef } from 'react';
import { useSiteTheme } from '@/components/theme/ThemeProvider';

interface AsciiBrandBackdropProps {
  ribsPaths: string[];
  letterPaths: string[];
}

// High-res offscreen mask resolution for razor-sharp infinite scroll scaling.
const MASK_SIZE = 512;

// Crisp density ramps ordered light -> dense.
// Ribs stay slightly lighter/open so the bold E-A-Y monogram letters stand out sharply.
const RIBS_RAMP = ['·', ':', '-', '=', '+', '*'];
const LETTER_RAMP = ['=', '+', '*', '#', '%', '@'];
const AMBIENT_RAMP = [' ', ' ', ' ', '·', ':', '.'];
const SCRAMBLE_RAMP = ['0', '1', '/', '\\', '|', '+', '*', '#', '%', '@', '='];

// First-render intro choreography duration (seconds).
const INTRO_DURATION = 2.0;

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
      letterBase: 0.24,
      letterBoost: 0.34,
      ambientBase: 0.08,
      pointerGain: 0.38,
    };
  }

  if (theme === 'ascii') {
    return {
      accentRgb,
      inkRgb,
      ambientRgb,
      ribBase: 0.22,
      ribBoost: 0.36,
      letterBase: 0.38,
      letterBoost: 0.48,
      ambientBase: 0.12,
      pointerGain: 0.48,
    };
  }

  // Default Obsidian Dark: balanced amber ribs + unmistakable bright E-A-Y monogram letters.
  return {
    accentRgb,
    inkRgb,
    ambientRgb,
    ribBase: 0.2,
    ribBoost: 0.34,
    letterBase: 0.34,
    letterBoost: 0.46,
    ambientBase: 0.085,
    pointerGain: 0.46,
  };
}

function cellHash(col: number, row: number): number {
  let n = Math.imul(col, 374761393) + Math.imul(row, 668265263);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - (1 - c) * (1 - c) * (1 - c);
}

function easeInOutQuad(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

/**
 * Full-viewport animated ASCII brand monogram built from the exact SVG paths
 * of `public/brand/eay-mark.svg`.
 *
 * - Pre-bakes a high-res 512x512 alpha mask so scaling stays razor-sharp
 *   (especially the negative-space gaps inside the isometric `E`, `A`, and `Y`).
 * - At the top of the page, sits large and clear on the left side beside the routing card.
 * - As you scroll down, smoothly expands into a monumental full-viewport sculpture
 *   gliding toward center with scroll-velocity energy waves.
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

    // Pre-bake exact EAY monogram into a 512x512 dual-channel alpha lookup table once.
    // Red channel = hexagonal ribs, Green channel = E / A / Y letters.
    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = MASK_SIZE;
    maskCanvas.height = MASK_SIZE;
    const maskCtx = maskCanvas.getContext('2d', { willReadFrequently: true });

    const ribAlpha = new Uint8Array(MASK_SIZE * MASK_SIZE);
    const letterAlpha = new Uint8Array(MASK_SIZE * MASK_SIZE);

    if (maskCtx) {
      const scale = MASK_SIZE / 100;
      maskCtx.clearRect(0, 0, MASK_SIZE, MASK_SIZE);
      maskCtx.save();
      maskCtx.scale(scale, scale);

      maskCtx.fillStyle = 'rgb(255, 0, 0)';
      for (const d of ribsPaths) {
        maskCtx.fill(new Path2D(d), 'evenodd');
      }

      maskCtx.globalCompositeOperation = 'lighter';
      maskCtx.fillStyle = 'rgb(0, 255, 0)';
      for (const d of letterPaths) {
        maskCtx.fill(new Path2D(d), 'evenodd');
      }
      maskCtx.restore();

      const pixels = maskCtx.getImageData(0, 0, MASK_SIZE, MASK_SIZE).data;
      for (let i = 0; i < MASK_SIZE * MASK_SIZE; i++) {
        ribAlpha[i] = pixels[i * 4];
        letterAlpha[i] = pixels[i * 4 + 1];
      }
    }

    let width = 0;
    let height = 0;
    let dpr = 1;
    let cellW = 8.4;
    let cellH = 11.2;
    let cols = 0;
    let rows = 0;
    let hashArr = new Float32Array(0);
    let maxScreenDist = 1;

    // Smoothed pointer & scroll states.
    const pointer = { x: -9999, y: -9999, targetX: -9999, targetY: -9999, strength: 0 };
    let targetScrollP = 0;
    let smoothScrollP = 0;
    let scrollEnergy = 0;
    let lastScrollY = window.scrollY || 0;

    const updateScrollTarget = () => {
      const sy = window.scrollY || 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetScrollP = Math.max(0, Math.min(1, sy / maxScroll));
      const delta = Math.abs(sy - lastScrollY);
      lastScrollY = sy;
      if (delta > 0) {
        scrollEnergy = Math.min(1, scrollEnergy + delta / 420);
      }
    };

    const buildGrid = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);

      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Finer monospace pitch gives ~2x sharper strokes inside the isometric `E`, `A`, and `Y`.
      const fontSize = width < 640 ? 8.5 : width < 1280 ? 9.5 : 10;
      cellW = Math.round(fontSize * 0.84 * 10) / 10;
      cellH = Math.round(fontSize * 1.12 * 10) / 10;
      cols = Math.ceil(width / cellW) + 1;
      rows = Math.ceil(height / cellH) + 1;

      const total = cols * rows;
      hashArr = new Float32Array(total);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          hashArr[r * cols + c] = cellHash(c, r);
        }
      }

      maxScreenDist = Math.hypot(width, height) * 0.85;

      const resolvedMono =
        window.getComputedStyle(document.documentElement).getPropertyValue('--font-geist-mono').trim() ||
        'ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.font = `600 ${fontSize}px ${resolvedMono}, ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
    };

    const drawFrame = (timeSec: number, settled = false) => {
      const palette = paletteRef.current ?? readPalette(themeRef.current);
      ctx.clearRect(0, 0, width, height);

      // Smooth scroll-linked scale expansion & horizontal glide.
      smoothScrollP += (targetScrollP - smoothScrollP) * (settled ? 1 : 0.12);
      scrollEnergy *= settled ? 0 : 0.9;

      const scrollEase = easeInOutQuad(smoothScrollP);
      const isDesktop = width >= 1024;

      // Hero size stays large enough for razor-sharp E/A/Y; expands into monumental full-viewport backdrop on scroll.
      const baseSize = isDesktop
        ? Math.min(width * 0.54, height * 0.86, 760)
        : Math.min(width * 0.94, height * 0.72, 560);
      const expandedSize = isDesktop
        ? Math.max(width * 1.05, height * 1.38)
        : Math.max(width * 1.55, height * 1.25);

      const introZoom = settled ? 1 : 0.84 + 0.16 * easeOutCubic(Math.min(1, timeSec / 1.35));
      const logoSize = (baseSize + (expandedSize - baseSize) * scrollEase) * introZoom;
      const halfLogo = logoSize * 0.5;
      const invLogo = 1 / Math.max(1, logoSize);

      // Glide smoothly from left hero focus -> centered monumental backdrop while scrolling down.
      const startCx = isDesktop ? Math.max(baseSize * 0.45, width * 0.25) : width * 0.5;
      const endCx = width * 0.5;
      const logoCx = startCx + (endCx - startCx) * scrollEase;

      const startCy = isDesktop ? height * 0.48 : height * 0.44;
      const endCy = height * 0.5;
      const logoCy = startCy + (endCy - startCy) * scrollEase + Math.sin(timeSec * 0.5) * 4;

      const offsetX = logoCx - halfLogo;
      const offsetY = logoCy - halfLogo;
      const maxLogoDist = halfLogo * 1.04;

      // Keep edge vignette centered on the live monogram position.
      if (vignetteRef.current) {
        const vx = ((logoCx / Math.max(1, width)) * 100).toFixed(1);
        const vy = ((logoCy / Math.max(1, height)) * 100).toFixed(1);
        const innerStop = (28 + scrollEase * 16).toFixed(1);
        vignetteRef.current.style.background = `radial-gradient(circle at ${vx}% ${vy}%, transparent ${innerStop}%, color-mix(in srgb, var(--color-bg) 68%, transparent) 98%)`;
      }

      // First-render intro choreography.
      const introT = settled ? 1 : Math.min(1, timeSec / INTRO_DURATION);
      const introActive = introT < 1;
      const shockRadius = easeOutCubic(Math.min(1, timeSec / 1.1)) * maxScreenDist;
      const shockFade = Math.max(0, 1 - Math.max(0, timeSec - 0.45) / 1.0);
      const decodeRadius = easeOutCubic(Math.min(1, timeSec / 1.25)) * maxLogoDist * 1.38;
      const igniteSweep = ((timeSec - 0.4) / 1.15) * 1.7 - 0.3;

      // Smooth pointer interpolation.
      pointer.x += (pointer.targetX - pointer.x) * 0.16;
      pointer.y += (pointer.targetY - pointer.y) * 0.16;
      pointer.strength += ((pointer.targetX > -500 ? 1 : 0) - pointer.strength) * 0.08;

      // Living steady-state energy waves (boosted dynamically as you scroll).
      const steadyGain = settled ? 1 : easeOutCubic(Math.max(0, (timeSec - 0.85) / 0.95));
      const pulsePhase = (timeSec * (0.26 + scrollEnergy * 0.25)) % 1.35;
      const pulseRadius = pulsePhase * maxLogoDist * 1.22;
      const sweepPos = ((timeSec * 0.17) % 1.9) - 0.35;
      const breath = 0.5 + 0.5 * Math.sin(timeSec * 0.95);

      // Gentle attenuation as logo expands massively behind mid/lower text sections.
      const depthFade = 1 - scrollEase * 0.22;

      for (let r = 0; r < rows; r++) {
        const drawY = r * cellH + cellH * 0.5;
        const ny = (drawY - offsetY) * invLogo;
        const inY = ny >= 0 && ny < 1;
        const my = inY ? Math.min(MASK_SIZE - 1, (ny * MASK_SIZE) | 0) : 0;
        const myOffset = my * MASK_SIZE;

        for (let c = 0; c < cols; c++) {
          const drawX = c * cellW + cellW * 0.5;
          const idx = r * cols + c;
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

          // Sample pre-baked 512x512 alpha mask.
          let isLetter = false;
          let isRib = false;
          const nx = (drawX - offsetX) * invLogo;
          if (inY && nx >= 0 && nx < 1) {
            const mx = Math.min(MASK_SIZE - 1, (nx * MASK_SIZE) | 0);
            const mi = myOffset + mx;
            const lA = letterAlpha[mi];
            const rA = ribAlpha[mi];
            // High letter threshold preserves every thin gap inside the isometric `E`, `A`, and `Y`.
            if (lA >= 150) {
              isLetter = true;
            } else if (rA >= 145 && lA < 60) {
              isRib = true;
            }
          }

          if (!isLetter && !isRib) {
            const worldDist = Math.hypot(drawX - logoCx, drawY - logoCy);

            let introWave = 0;
            if (introActive && shockFade > 0.01) {
              const sd = Math.abs(worldDist - shockRadius);
              if (sd < 76) {
                const sw = 1 - sd / 76;
                introWave = sw * sw * shockFade;
              }
            }

            if (introWave < 0.08 && pGlow < 0.06 && h < 0.72) continue;

            const ambientVisible = settled
              ? 1
              : Math.max(0, Math.min(1, (shockRadius - worldDist + 100) / 140));
            const waveAmbient =
              0.5 + 0.5 * Math.sin(timeSec * 0.8 + c * 0.2 + r * 0.18 + h * 6.2831);
            const alpha =
              palette.ambientBase * (0.35 + 0.65 * waveAmbient) * ambientVisible +
              pGlow * palette.pointerGain * 0.58 +
              introWave * 0.52;

            if (alpha < 0.028) continue;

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
                ? `rgba(${palette.accentRgb}, ${Math.min(0.88, alpha).toFixed(3)})`
                : `rgba(${palette.ambientRgb}, ${alpha.toFixed(3)})`;
            ctx.fillText(glyph, drawX, drawY);
            continue;
          }

          // Active EAY monogram cell (hexagonal rib OR crisp E-A-Y letter).
          const dist = Math.hypot(drawX - logoCx, drawY - logoCy);

          // Per-cell radial decode progress during first render.
          const cellRevealThreshold = dist + (h - 0.5) * 90;
          if (!settled && cellRevealThreshold > decodeRadius + 125) continue;

          const lockProgress = settled
            ? 1
            : Math.max(0, Math.min(1, (decodeRadius + 125 - cellRevealThreshold) / 145));
          const isDecoding = lockProgress < 0.99;
          const snapFlash = isDecoding ? Math.sin(lockProgress * Math.PI) * 0.9 : 0;

          let igniteGlow = 0;
          if (introActive && igniteSweep > -0.25 && igniteSweep < 1.6) {
            const ig = nx * 0.72 + ny * 0.48;
            igniteGlow = Math.max(0, 1 - Math.abs(ig - igniteSweep) / 0.18);
          }

          // Steady radial pulse + diagonal sheen + scroll velocity energy surge.
          const ringDelta = Math.abs(dist - pulseRadius);
          const ringGlow = Math.max(0, 1 - ringDelta / (80 + scrollEase * 60)) * steadyGain;
          const ringEnergy = ringGlow * ringGlow;

          const diag = nx * 0.72 + ny * 0.48;
          const sheenEnergy = Math.max(0, 1 - Math.abs(diag - sweepPos) / 0.14) * steadyGain;

          const twinkle = 0.5 + 0.5 * Math.sin(timeSec * (1.2 + h * 2.1) + h * 31.4);
          const shimmerStep = twinkle > 0.92 ? 1 : twinkle < 0.08 ? -1 : 0;

          const energy = Math.min(
            1,
            0.25 +
              breath * 0.1 +
              ringEnergy * 0.72 +
              sheenEnergy * 0.55 +
              scrollEnergy * 0.42 +
              igniteGlow * 0.75 +
              snapFlash * 0.85 +
              pGlow * 0.95
          );

          let glyph: string;
          if (isDecoding && lockProgress < 0.72) {
            const sIdx =
              Math.floor(timeSec * 24 + h * SCRAMBLE_RAMP.length + c * 0.7 + r * 0.4) %
              SCRAMBLE_RAMP.length;
            glyph = SCRAMBLE_RAMP[sIdx];
          } else if (isLetter) {
            const rampIdx = Math.max(
              0,
              Math.min(
                LETTER_RAMP.length - 1,
                Math.round(energy * (LETTER_RAMP.length - 1) + shimmerStep * 0.4)
              )
            );
            glyph = LETTER_RAMP[rampIdx];
          } else {
            const rampIdx = Math.max(
              0,
              Math.min(
                RIBS_RAMP.length - 1,
                Math.round(energy * (RIBS_RAMP.length - 1) + shimmerStep * 0.5)
              )
            );
            glyph = RIBS_RAMP[rampIdx];
          }

          if (isLetter) {
            const alpha = Math.min(
              0.98,
              ((palette.letterBase + energy * palette.letterBoost + pGlow * palette.pointerGain) *
                Math.max(0.35, lockProgress) +
                snapFlash * 0.25) *
                depthFade
            );
            const useAccent =
              isDecoding ||
              igniteGlow > 0.55 ||
              pGlow > 0.5 ||
              ringEnergy > 0.82 ||
              sheenEnergy > 0.86 ||
              scrollEnergy > 0.65;
            ctx.fillStyle = useAccent
              ? `rgba(${palette.accentRgb}, ${alpha.toFixed(3)})`
              : `rgba(${palette.inkRgb}, ${alpha.toFixed(3)})`;
            ctx.fillText(glyph, drawX, drawY);
          } else {
            const alpha = Math.min(
              0.92,
              ((palette.ribBase + energy * palette.ribBoost + pGlow * palette.pointerGain) *
                Math.max(0.28, lockProgress) +
                snapFlash * 0.22) *
                depthFade
            );
            ctx.fillStyle = `rgba(${palette.accentRgb}, ${alpha.toFixed(3)})`;
            ctx.fillText(glyph, drawX, drawY);
          }
        }
      }
    };

    buildGrid();
    updateScrollTarget();
    smoothScrollP = targetScrollP;
    drawFrame(reducedMotion ? INTRO_DURATION : 0, reducedMotion);

    redrawRef.current = () => {
      if (reducedMotion) {
        drawFrame(INTRO_DURATION, true);
      }
    };

    const startTime = performance.now();

    const onPointerMove = (e: PointerEvent) => {
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
    };
    const onPointerLeave = () => {
      pointer.targetX = -9999;
      pointer.targetY = -9999;
    };
    const onScroll = () => {
      updateScrollTarget();
      if (reducedMotion) {
        smoothScrollP = targetScrollP;
        drawFrame(INTRO_DURATION, true);
      }
    };
    let resizeRaf = 0;
    const onResize = () => {
      window.cancelAnimationFrame(resizeRaf);
      resizeRaf = window.requestAnimationFrame(() => {
        buildGrid();
        updateScrollTarget();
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
      <div
        ref={vignetteRef}
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 25% 48%, transparent 28%, color-mix(in srgb, var(--color-bg) 68%, transparent) 98%)',
        }}
      />
    </div>
  );
}
