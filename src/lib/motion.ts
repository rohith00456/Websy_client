"use client";

import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export interface SpringConfig {
  tension: number;
  friction: number;
}

export const SPRINGS = {
  REVEAL: { tension: 90, friction: 26 },
  ITEM: { tension: 170, friction: 24 },
  SHEET: { tension: 190, friction: 26 },
  FIGURE: { tension: 200, friction: 24 },
  TYPE: { tension: 210, friction: 24 },
  YEAR: { tension: 190, friction: 24 },
  COPY: { tension: 110, friction: 26 },
  COPY_FAST: { tension: 150, friction: 24 },
  NAME: { tension: 190, friction: 24 },
  VEIL: { tension: 70, friction: 24 },
  CLEAR: { tension: 140, friction: 26 },
  YEAR_SETTLE: { tension: 32, friction: 26 },
  TRIGGER: { tension: 140, friction: 30 },
} as const satisfies Record<string, SpringConfig>;

export type SpringMode = "always" | "once" | "forward";

type TickCallback = (time: number, dt: number) => void;
interface Subscriber {
  cb: TickCallback;
  getFramerate: () => number;
  last: number;
}

const subscribers = new Set<Subscriber>();
let rafId: number | null = null;
let prevTime: number | null = null;
let lenisInstance: Lenis | null = null;
let lenisSubscribed = false;

function loop(time: number) {
  if (subscribers.size === 0) {
    rafId = null;
    prevTime = null;
    return;
  }
  const dt = prevTime === null ? 16.67 : Math.min(64, time - prevTime);
  prevTime = time;

  const snapshot = Array.from(subscribers);
  for (const sub of snapshot) {
    if (!subscribers.has(sub)) continue;
    const minInterval = sub.getFramerate();
    if (minInterval <= 0 || time - sub.last > minInterval) {
      sub.last = time;
      sub.cb(time, dt);
    }
  }
  rafId = requestAnimationFrame(loop);
}

/**
 * Ensures Lenis is initialized and registered FIRST in the shared rAF ticker
 * so every scroll reader sees the exact same frame's scrollY.
 */
export function ensureLenis(): Lenis | null {
  if (typeof window === "undefined") return null;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return null;

  if (!lenisInstance) {
    lenisInstance = new Lenis({
      smoothWheel: true,
      lerp: 0.085,
      wheelMultiplier: 0.9,
    });
    lenisInstance.on("scroll", () => {
      ScrollTrigger.update();
    });
  }

  if (!lenisSubscribed) {
    lenisSubscribed = true;
    // Registered first before any subscriber
    const sub: Subscriber = {
      cb: (time) => {
        lenisInstance?.raf(time);
      },
      getFramerate: () => 0,
      last: -1e9,
    };
    subscribers.add(sub);
    if (rafId === null) {
      rafId = requestAnimationFrame(loop);
    }
  }

  return lenisInstance;
}

export function subscribeTicker(
  cb: TickCallback,
  getFramerate: () => number = () => 0
): () => void {
  ensureLenis();
  const sub: Subscriber = { cb, getFramerate, last: -1e9 };
  subscribers.add(sub);
  if (rafId === null) {
    rafId = requestAnimationFrame(loop);
  }
  return () => {
    subscribers.delete(sub);
    if (subscribers.size === 0 && rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
      prevTime = null;
    }
  };
}

/**
 * Steps a damped mass=1 spring using 1ms substeps up to 64ms per frame,
 * matching react-spring's numerical solver.
 */
export function stepSpring(
  state: { value: number; velocity: number },
  target: number,
  config: SpringConfig,
  dtMs: number,
  precision = 0.005
): boolean {
  const clampedDt = Math.min(64, Math.max(1, dtMs));
  const steps = Math.max(1, Math.ceil(clampedDt));
  const stepSec = clampedDt / steps / 1000;

  for (let i = 0; i < steps; i++) {
    const force = -config.tension * (state.value - target);
    const damping = -config.friction * state.velocity;
    const accel = force + damping;
    state.velocity += accel * stepSec;
    state.value += state.velocity * stepSec;
  }

  if (
    Math.abs(state.velocity) < precision &&
    Math.abs(target - state.value) < precision
  ) {
    state.value = target;
    state.velocity = 0;
    return true;
  }
  return false;
}

export function useInViewGate(
  ref: React.RefObject<Element | null>,
  options?: { rootMargin?: string; threshold?: number; once?: boolean }
): boolean {
  const [inView, setInView] = useState(false);
  const rootMargin = options?.rootMargin ?? "0px 0px 8% 0px";
  const threshold = options?.threshold ?? 0;
  const once = options?.once ?? true;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setInView(true);
      return;
    }

    const checkRect = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const visible = rect.top < vh * 1.05 && rect.bottom > 0;
      if (visible) {
        setInView(true);
      } else if (!once) {
        setInView(false);
      }
      return visible;
    };

    if (checkRect() && once) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            if (once) observer.disconnect();
          } else if (!once) {
            setInView(false);
          }
        }
      },
      { rootMargin, threshold: 0 }
    );

    observer.observe(el);
    window.addEventListener("scroll", checkRect, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", checkRect);
    };
  }, [ref, rootMargin, threshold, once]);

  return inView;
}

export type PoseKey =
  | "top_top"
  | "center_top"
  | "bottom_top"
  | "top_bottom"
  | "center_bottom"
  | "bottom_bottom"
  | "top_center"
  | "center_center"
  | "bottom_center";

export function computeTriggerProgress(
  el: Element,
  start: PoseKey,
  end: PoseKey
): number {
  const bb = el.getBoundingClientRect();
  const vh = window.innerHeight || 1;
  const poses: Record<PoseKey, number> = {
    top_top: bb.top,
    center_top: bb.top + bb.height / 2,
    bottom_top: bb.bottom,
    top_bottom: bb.top - vh,
    center_bottom: bb.top + bb.height / 2 - vh,
    bottom_bottom: bb.bottom - vh,
    top_center: bb.top - vh / 2,
    center_center: bb.top + bb.height / 2 - vh / 2,
    bottom_center: bb.bottom - vh / 2,
  };
  const scrollStart = poses[start];
  const scrollEnd = poses[end];
  const length = Math.abs(scrollStart - scrollEnd) || 1;
  return Math.min(Math.max(0, 1 - (scrollStart + length) / length), 1);
}

/**
 * Observes an element with IntersectionObserver + 10-frame tail and drives
 * a damped TRIGGER spring towards its scroll progress.
 */
export function useScrollProgress(
  ref: React.RefObject<Element | null>,
  start: PoseKey = "top_bottom",
  end: PoseKey = "top_top",
  config: SpringConfig = SPRINGS.TRIGGER,
  onProgress?: (value: number) => void
): void {
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let inView = false;
    let tailFrames = 10;
    const spring = { value: computeTriggerProgress(el, start, end), velocity: 0 };

    onProgressRef.current?.(spring.value);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            inView = true;
            tailFrames = 10;
          } else {
            inView = false;
            tailFrames = 10;
          }
        }
      },
      { threshold: 0 }
    );
    observer.observe(el);

    const unsub = subscribeTicker(
      (_time, dt) => {
        if (!inView && tailFrames <= 0) return;
        if (!inView) tailFrames -= 1;

        const target = computeTriggerProgress(el, start, end);
        const settled = stepSpring(spring, target, config, dt, 0.0008);
        if (!settled || Math.abs(target - spring.value) < 0.0008) {
          onProgressRef.current?.(spring.value);
        }
      },
      () => 0
    );

    return () => {
      observer.disconnect();
      unsub();
    };
  }, [ref, start, end, config]);
}
