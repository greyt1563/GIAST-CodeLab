/** Canvas that draws the turtle scene, animating new items according to the turtle's speed. */
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from 'react';
import { drawScene, type Scene } from './turtleScene';

export interface TurtleCanvasHandle {
  /** Call after the scene changed. */
  invalidate(): void;
  /** Draw everything now (skip the animation). */
  finish(): void;
  toPngBlob(): Promise<Blob | null>;
}

interface Props {
  scene: Scene;
  grid: boolean;
  label: string;
  /** Items already drawn by earlier notebook cells: shown at once, without animation. */
  alreadyDrawn?: number;
}

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const TurtleCanvas = forwardRef<TurtleCanvasHandle, Props>(function TurtleCanvas({ scene, grid, label, alreadyDrawn = 0 }, ref) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const shown = useRef(alreadyDrawn);
  const raf = useRef<number | null>(null);
  const size = useRef({ w: 400, h: 300, dpr: 1 });
  const gridRef = useRef(grid);
  gridRef.current = grid;

  const paint = useCallback(() => {
    const c = canvas.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    const { w, h, dpr } = size.current;
    drawScene(ctx, scene, w, h, dpr, { upTo: shown.current, grid: gridRef.current });
  }, [scene]);

  const step = useCallback(() => {
    raf.current = null;
    const total = scene.items.length;
    if (shown.current > total) shown.current = total;
    if (shown.current < total) {
      // Speed 0 or reduced-motion: draw at once. Otherwise draw a few items per frame.
      const speeds = [...scene.turtles.values()].map((t) => t.speed);
      const speed = speeds.length ? Math.max(...speeds) : 3;
      const budget = speed === 0 || reducedMotion() ? Infinity : speed * speed * 2;
      shown.current = Math.min(total, shown.current + budget);
    }
    paint();
    if (shown.current < total) raf.current = requestAnimationFrame(step);
  }, [scene, paint]);

  const invalidate = useCallback(() => {
    if (scene.items.length < shown.current) shown.current = scene.items.length;
    if (raf.current === null) raf.current = requestAnimationFrame(step);
  }, [scene, step]);

  useImperativeHandle(ref, () => ({
    invalidate,
    finish: () => {
      shown.current = scene.items.length;
      paint();
    },
    toPngBlob: () =>
      new Promise((resolve) => {
        const c = canvas.current;
        if (!c) return resolve(null);
        shown.current = scene.items.length;
        paint();
        c.toBlob((b) => resolve(b), 'image/png');
      }),
  }));

  useEffect(() => {
    const el = wrap.current;
    const c = canvas.current;
    if (!el || !c) return;
    const resize = () => {
      const w = Math.max(200, el.clientWidth);
      const h = Math.round(w * 0.75);
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      size.current = { w, h, dpr };
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      c.style.height = `${h}px`;
      paint();
    };
    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(el);
    return () => {
      ro?.disconnect();
      if (raf.current !== null) cancelAnimationFrame(raf.current);
    };
  }, [paint]);

  useEffect(() => {
    paint();
  }, [grid, paint]);

  return (
    <div ref={wrap} className="turtle-canvas-wrap">
      <canvas ref={canvas} className="turtle-canvas" role="img" aria-label={label} data-testid="turtle-canvas" />
    </div>
  );
});
