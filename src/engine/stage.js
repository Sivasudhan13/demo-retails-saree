import { useEffect, useRef } from 'react';

// Pseudocode 1, 2, 3: Shared stage controller for all live canvas scenes.
// Owns the clock, pointer, visibility, idle pre-warm queue, and adaptive sharpness.

class StageManager {
  constructor() {
    this.scenes = new Set();
    this.warmQueue = [];
    this.rafId = null;
    this.lastTime = 0;
    this.lateCounter = 0;
    this.dprScale = 1.0;
    this.minDprScale = 0.55;
    this.maxPixelBudget = 2400 * 1400;
    this.isScrolling = false;
    this.scrollTimer = null;
    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (typeof window !== 'undefined') {
      window.addEventListener(
        'scroll',
        () => {
          this.isScrolling = true;
          clearTimeout(this.scrollTimer);
          this.scrollTimer = setTimeout(() => {
            this.isScrolling = false;
            this.processWarmQueue();
          }, 180);
        },
        { passive: true }
      );

      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
          this.lastTime = performance.now();
          this.ensureLoop();
        }
      });
    }
  }

  enqueueWarm(fn) {
    this.warmQueue.push(fn);
    if (!this.isScrolling) {
      this.processWarmQueue();
    }
  }

  processWarmQueue() {
    if (this.isScrolling || this.warmQueue.length === 0) return;
    const next = this.warmQueue.shift();
    const run = () => {
      if (!this.isScrolling && next) {
        try {
          next();
        } catch {
          // ignore prewarm errors
        }
      }
      if (this.warmQueue.length > 0 && !this.isScrolling) {
        this.processWarmQueue();
      }
    };
    if (typeof requestIdleCallback !== 'undefined') {
      requestIdleCallback(run, { timeout: 300 });
    } else {
      setTimeout(run, 32);
    }
  }

  register(scene) {
    this.scenes.add(scene);
    this.ensureLoop();
    return () => {
      this.scenes.delete(scene);
    };
  }

  ensureLoop() {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    const tick = (now) => {
      if (document.hidden || this.scenes.size === 0) {
        this.rafId = null;
        return;
      }

      const dt = Math.min((now - this.lastTime) / 1000, 0.05);
      const frameMs = now - this.lastTime;
      this.lastTime = now;

      // Pseudocode 3: Sharpness that steps down on missed frames
      if (frameMs > 20) {
        this.lateCounter += 2;
      } else {
        this.lateCounter = Math.max(0, this.lateCounter - 0.5);
      }

      if (this.lateCounter > 16 && this.dprScale > this.minDprScale) {
        this.dprScale = Math.max(this.minDprScale, this.dprScale - 0.15);
        this.lateCounter = 0;
        this.scenes.forEach((s) => s.resize && s.resize());
      }

      this.scenes.forEach((scene) => {
        if (scene.isVisible) {
          scene.draw(now / 1000, dt);
        }
      });

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }
}

export const stageManager = new StageManager();

export function useStage(canvasRef, drawFn, deps = []) {
  const stateRef = useRef({
    isVisible: false,
    px: 0.5,
    py: 0.5,
    targetPx: 0.5,
    targetPy: 0.5,
    width: 1,
    height: 1,
    dpr: 1,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const state = stateRef.current;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const baseDpr = Math.min(window.devicePixelRatio || 1, 2);
      const dpr = Math.max(1, baseDpr * stageManager.dprScale);
      const w = Math.floor(rect.width * dpr);
      const h = Math.floor(rect.height * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      state.width = w;
      state.height = h;
      state.cssWidth = rect.width;
      state.cssHeight = rect.height;
      state.dpr = dpr;
    };

    resize();

    const observer = new IntersectionObserver(
      ([entry]) => {
        state.isVisible = entry.isIntersecting;
        if (entry.isIntersecting) {
          resize();
          stageManager.ensureLoop();
        }
      },
      { rootMargin: '120px 0px' }
    );
    observer.observe(canvas);

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      state.targetPx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      state.targetPy = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    };

    const parent = canvas.parentElement || canvas;
    parent.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', resize, { passive: true });

    const sceneObj = {
      get isVisible() {
        return state.isVisible;
      },
      resize,
      draw: (time, dt) => {
        // Smooth pointer spring
        const k = 1 - Math.exp(-8 * dt);
        state.px += (state.targetPx - state.px) * k;
        state.py += (state.targetPy - state.py) * k;
        drawFn(canvas, state, time, dt, stageManager.reducedMotion);
      },
    };

    const unregister = stageManager.register(sceneObj);

    return () => {
      unregister();
      observer.disconnect();
      parent.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', resize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return stateRef;
}
