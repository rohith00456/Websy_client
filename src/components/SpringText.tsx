"use client";

import { useEffect, useRef } from "react";
import {
  SPRINGS,
  stepSpring,
  subscribeTicker,
  useInViewGate,
  type SpringConfig,
  type SpringMode,
} from "@/lib/motion";

interface SpringTextProps {
  text: string;
  by?: "word" | "letter";
  stagger?: number;
  delay?: number;
  config?: SpringConfig;
  mode?: SpringMode;
  active?: boolean;
  gapEm?: number;
  className?: string;
  unitClassName?: string;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
}

export default function SpringText({
  text,
  by = "word",
  stagger = 80,
  delay = 0,
  config = SPRINGS.REVEAL,
  mode = "forward",
  active,
  gapEm = 0.3,
  className = "",
  unitClassName = "",
  as: Tag = "div",
}: SpringTextProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const unitRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const inView = useInViewGate(rootRef, {
    rootMargin: "0px 0px 8% 0px",
    threshold: 0,
    once: mode === "once",
  });

  const isControlled = typeof active === "boolean";
  const gateOpenRef = useRef<boolean>(false);
  gateOpenRef.current = isControlled ? Boolean(active) : inView;

  const units =
    by === "letter" ? Array.from(text) : text.split(/\s+/).filter(Boolean);
  const initialY = by === "letter" ? 0.3 : 0.35;

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) {
      for (const span of unitRefs.current) {
        if (!span) continue;
        span.style.opacity = "1";
        span.style.transform = "translate3d(0, 0em, 0)";
      }
      return;
    }

    const states = units.map(() => ({
      opacity: { value: 0, velocity: 0 },
      y: { value: initialY, velocity: 0 },
    }));

    let startedAt: number | null = null;
    let everPlayed = false;
    let scrolledDown = false;
    let allSettled = false;

    const handleScroll = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= 0) scrolledDown = true;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });

    const unsub = subscribeTicker(
      (time, dt) => {
        const gateOpen = gateOpenRef.current;
        if (gateOpen) {
          everPlayed = true;
          if (startedAt === null) startedAt = time;
        }

        const effectiveActive =
          mode === "once"
            ? everPlayed
            : mode === "forward"
              ? gateOpen || (everPlayed && scrolledDown)
              : gateOpen;

        if (!effectiveActive && startedAt === null) return;
        if (effectiveActive && allSettled && mode !== "always") return;

        let settledCount = 0;
        const elapsed = startedAt === null ? 0 : time - startedAt;

        for (let i = 0; i < states.length; i++) {
          const span = unitRefs.current[i];
          if (!span) continue;

          const unitDelay = delay + i * stagger;
          const unitActive = effectiveActive && elapsed >= unitDelay;
          const targetOpacity = unitActive ? 1 : 0;
          const targetY = unitActive ? 0 : initialY;

          const s1 = stepSpring(
            states[i].opacity,
            targetOpacity,
            config,
            dt,
            0.001
          );
          const s2 = stepSpring(states[i].y, targetY, config, dt, 0.001);

          span.style.opacity = states[i].opacity.value.toFixed(4);
          span.style.transform = `translate3d(0, ${states[i].y.value.toFixed(4)}em, 0)`;
          if (s1 && s2) settledCount += 1;
        }

        allSettled = settledCount === states.length;
      },
      () => 0
    );

    return () => {
      window.removeEventListener("scroll", handleScroll);
      unsub();
    };
  }, [mode, delay, stagger, config, initialY, units.length]);

  return (
    <Tag ref={rootRef as never} className={`relative ${className}`}>
      <span className="sr-only">{text}</span>
      <span
        aria-hidden="true"
        className="flex flex-wrap"
        style={{ columnGap: `${gapEm}em` }}
      >
        {units.map((unit, i) => (
          <span
            key={`${unit}-${i}`}
            ref={(node) => {
              unitRefs.current[i] = node;
            }}
            className={`inline-block will-change-transform ${unitClassName}`}
            style={{ opacity: 0, transform: `translate3d(0, ${initialY}em, 0)` }}
          >
            {unit === " " ? "\u00A0" : unit}
          </span>
        ))}
      </span>
    </Tag>
  );
}
