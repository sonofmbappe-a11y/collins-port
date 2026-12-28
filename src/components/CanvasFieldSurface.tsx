import React, { useEffect, useRef } from 'react';

interface CanvasFieldSurfaceProps {
  className?: string;
  tone?: 'light' | 'dark';
  spacing?: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

/**
 * Interactive universal 2D canvas vector-field inspired by CanvasUI force-field surfaces.
 * Uses crisp hairline ticks that orient toward/away from the pointer and emit subtle
 * geometric ripples on click. Automatically pauses when offscreen and respects reduced motion.
 */
export const CanvasFieldSurface: React.FC<CanvasFieldSurfaceProps> = ({
  className = '',
  tone = 'light',
  spacing = 42,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let isVisible = true;

    const pointer = { x: -9999, y: -9999, active: false };
    const ripples: Ripple[] = [];

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (prefersReduced) drawFrame(0);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = parent.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (prefersReduced) return;
      const rect = parent.getBoundingClientRect();
      ripples.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        radius: 6,
        alpha: 0.42,
      });
      if (ripples.length > 4) ripples.shift();
    };

    const drawFrame = (timeSec: number) => {
      ctx.clearRect(0, 0, width, height);

      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      const baseStroke = tone === 'dark' ? '246, 244, 239' : '21, 22, 20';
      const oliveStroke = tone === 'dark' ? '168, 180, 155' : '75, 88, 66';
      const skyStroke = tone === 'dark' ? '148, 189, 212' : '44, 86, 110';

      for (let r = 0; r < rows; r++) {
        const y = r * spacing + spacing * 0.5;
        for (let c = 0; c < cols; c++) {
          const x = c * spacing + spacing * 0.5;

          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const dist = Math.hypot(dx, dy);

          // Gentle ambient architectural drift when pointer is away
          let angle = Math.sin(x * 0.008 + timeSec * 0.35) * 0.28 + Math.cos(y * 0.008) * 0.2;
          let strength = 0;
          let rippleHit = 0;

          const influenceRadius = 170;
          if (pointer.active && dist < influenceRadius) {
            const t = 1 - dist / influenceRadius;
            strength = t * t;
            angle = Math.atan2(dy, dx);
          }

          // Additive geometric click ripple modulation (sky blue accent)
          for (let i = 0; i < ripples.length; i++) {
            const rip = ripples[i];
            const rd = Math.hypot(x - rip.x, y - rip.y);
            const band = Math.abs(rd - rip.radius);
            if (band < 38) {
              const rFactor = (1 - band / 38) * rip.alpha;
              strength = Math.min(1, strength + rFactor);
              rippleHit = Math.max(rippleHit, rFactor);
              angle += Math.atan2(y - rip.y, x - rip.x) * rFactor * 0.6;
            }
          }

          const len = 4.5 + strength * 11;
          const cos = Math.cos(angle) * len * 0.5;
          const sin = Math.sin(angle) * len * 0.5;

          ctx.beginPath();
          ctx.moveTo(x - cos, y - sin);
          ctx.lineTo(x + cos, y + sin);
          if (rippleHit > 0.08) {
            ctx.strokeStyle = `rgba(${skyStroke}, ${0.28 + rippleHit * 0.55})`;
            ctx.lineWidth = 1.3;
          } else if (strength > 0.14) {
            const mixSky = (c + r) % 3 === 0;
            ctx.strokeStyle = `rgba(${mixSky ? skyStroke : oliveStroke}, ${0.24 + strength * 0.48})`;
            ctx.lineWidth = 1.25;
          } else {
            ctx.strokeStyle = `rgba(${baseStroke}, ${tone === 'dark' ? 0.08 : 0.085})`;
            ctx.lineWidth = 1;
          }
          ctx.stroke();
        }
      }

      // Draw crisp expanding ripple rings on click in mineral light blue
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rip = ripples[i];
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${skyStroke}, ${rip.alpha * 0.62})`;
        ctx.lineWidth = 1.1;
        ctx.stroke();

        rip.radius += 5.2;
        rip.alpha *= 0.955;
        if (rip.alpha < 0.02) ripples.splice(i, 1);
      }
    };

    const tick = (now: number) => {
      if (!isVisible) return;
      drawFrame(now * 0.001);
      rafId = requestAnimationFrame(tick);
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const nextVis = entries.some((e) => e.isIntersecting);
              if (nextVis !== isVisible) {
                isVisible = nextVis;
                if (isVisible && !prefersReduced) {
                  cancelAnimationFrame(rafId);
                  rafId = requestAnimationFrame(tick);
                }
              }
            },
            { threshold: 0 }
          )
        : null;

    resize();
    observer?.observe(parent);
    window.addEventListener('resize', resize);
    parent.addEventListener('pointermove', onPointerMove, { passive: true });
    parent.addEventListener('pointerleave', onPointerLeave, { passive: true });
    parent.addEventListener('pointerdown', onPointerDown, { passive: true });

    if (!prefersReduced) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      parent.removeEventListener('pointermove', onPointerMove);
      parent.removeEventListener('pointerleave', onPointerLeave);
      parent.removeEventListener('pointerdown', onPointerDown);
    };
  }, [tone, spacing]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 ${className}`}
    />
  );
};
