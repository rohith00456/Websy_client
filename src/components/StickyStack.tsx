"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { subscribeTicker } from "@/lib/motion";

const RECEDE_SCALE = 0.9;
const RECEDE_SHADE = 0.22;

interface StickyStackProps {
  layers: ReactNode[];
}

export default function StickyStack({ layers }: StickyStackProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const innerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shadeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const phone = window.matchMedia("(max-width: 639px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const unsub = subscribeTicker(
      () => {
        const view = window.innerHeight || 1;
        const shrink = phone.matches || reduced.matches ? 0 : 1 - RECEDE_SCALE;

        for (let i = 0; i < layers.length - 1; i++) {
          const inner = innerRefs.current[i];
          const shade = shadeRefs.current[i];
          const next = layerRefs.current[i + 1];
          if (!inner || !shade || !next) continue;

          const p = Math.min(
            1,
            Math.max(0, 1 - next.getBoundingClientRect().top / view)
          );
          if (p > 0 && shrink > 0) {
            const s = (1 - shrink * p).toFixed(4);
            inner.style.transform = `scale3d(${s}, ${s}, 1)`;
            inner.style.willChange = "transform";
          } else {
            inner.style.transform = "";
            inner.style.willChange = "";
          }
          shade.style.opacity = `${(RECEDE_SHADE * p).toFixed(4)}`;
          inner.style.visibility = p >= 1 ? "hidden" : "visible";
        }
      },
      () => 0
    );

    return () => unsub();
  }, [layers.length]);

  return (
    <div ref={containerRef} className="relative bg-[#FEFAE0]">
      {layers.map((node, index) => {
        const isLast = index === layers.length - 1;
        return (
          <div
            key={index}
            ref={(el) => {
              layerRefs.current[index] = el;
            }}
            style={{ zIndex: index * 10 }}
            className={isLast ? "relative" : "sticky top-0"}
          >
            <div
              ref={(el) => {
                innerRefs.current[index] = el;
              }}
              style={{ transformOrigin: "center" }}
            >
              {node}
            </div>
            {!isLast && (
              <div
                ref={(el) => {
                  shadeRefs.current[index] = el;
                }}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[#1F241B] opacity-0 will-change-[opacity]"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
