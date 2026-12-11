"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown } from "lucide-react";
import { ensureLenis } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

interface ScrollVideoProps {
  frames: string[];
}

export default function ScrollVideo({ frames }: ScrollVideoProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fadeOverlayRef = useRef<HTMLDivElement | null>(null);
  const hudRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const progressTextRef = useRef<HTMLSpanElement | null>(null);

  const loadedImagesRef = useRef<(HTMLImageElement | null)[]>([]);
  const targetFloatFrameRef = useRef<number>(0);
  const currentFloatFrameRef = useRef<number>(0);
  const renderedFrameRef = useRef<number>(-1);
  const rafIdRef = useRef<number | null>(null);
  const needsDrawRef = useRef<boolean>(false);

  const [initialReady, setInitialReady] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);

  const totalFrames = frames.length;

  useEffect(() => {
    ensureLenis();
    if (totalFrames === 0) return;

    let cancelled = false;
    loadedImagesRef.current = new Array(totalFrames).fill(null);

    const drawFrame = (index: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) return;

      const imgs = loadedImagesRef.current;
      let img = imgs[index];

      if (!img || !img.complete || img.naturalWidth === 0) {
        for (let offset = 1; offset < totalFrames; offset++) {
          const prev = index - offset;
          if (prev >= 0 && imgs[prev]?.complete && imgs[prev]!.naturalWidth > 0) {
            img = imgs[prev];
            break;
          }
          const next = index + offset;
          if (
            next < totalFrames &&
            imgs[next]?.complete &&
            imgs[next]!.naturalWidth > 0
          ) {
            img = imgs[next];
            break;
          }
        }
      }

      if (!img || !img.complete || img.naturalWidth === 0) return;

      const cw = canvas.width;
      const ch = canvas.height;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;

      const scale = Math.max(cw / iw, ch / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (cw - dw) * 0.5;
      const dy = (ch - dh) * 0.5;

      ctx.drawImage(img, dx, dy, dw, dh);
      renderedFrameRef.current = index;
    };

    const resizeCanvas = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.floor(window.innerWidth * dpr);
      const height = Math.floor(window.innerHeight * dpr);

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        needsDrawRef.current = true;
      }
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const renderLoop = () => {
      if (cancelled) return;

      const diff = targetFloatFrameRef.current - currentFloatFrameRef.current;
      if (Math.abs(diff) > 0.02) {
        currentFloatFrameRef.current += diff * 0.28;
      } else {
        currentFloatFrameRef.current = targetFloatFrameRef.current;
      }

      const nextIdx = Math.min(
        totalFrames - 1,
        Math.max(0, Math.round(currentFloatFrameRef.current))
      );

      if (needsDrawRef.current || renderedFrameRef.current !== nextIdx) {
        needsDrawRef.current = false;
        drawFrame(nextIdx);
      }

      rafIdRef.current = requestAnimationFrame(renderLoop);
    };
    rafIdRef.current = requestAnimationFrame(renderLoop);

    let loadedCount = 0;
    const priorityBatchCount = Math.min(28, totalFrames);

    const loadSingleFrame = (idx: number): Promise<void> =>
      new Promise((resolve) => {
        if (cancelled) {
          resolve();
          return;
        }
        const img = new Image();
        img.decoding = "async";
        img.src = frames[idx];

        const finish = () => {
          if (cancelled) {
            resolve();
            return;
          }
          loadedImagesRef.current[idx] = img;
          loadedCount += 1;
          if (loadedCount === totalFrames || loadedCount % 8 === 0) {
            setLoadProgress(Math.round((loadedCount / totalFrames) * 100));
          }

          if (idx === 0) {
            setInitialReady(true);
            needsDrawRef.current = true;
          } else if (Math.abs(currentFloatFrameRef.current - idx) <= 2) {
            needsDrawRef.current = true;
          }
          resolve();
        };

        img.onload = finish;
        img.onerror = finish;
      });

    const runProgressivePreload = async () => {
      await loadSingleFrame(0);
      const priorityIndices: number[] = [];
      for (let i = 1; i < priorityBatchCount; i++) {
        priorityIndices.push(i);
      }
      await Promise.all(priorityIndices.map((idx) => loadSingleFrame(idx)));

      let cursor = priorityBatchCount;
      const worker = async () => {
        while (!cancelled && cursor < totalFrames) {
          const idx = cursor;
          cursor += 1;
          await loadSingleFrame(idx);
        }
      };

      const workers = Array.from({ length: 6 }, () => worker());
      await Promise.all(workers);
    };

    runProgressivePreload();

    const triggerEl = containerRef.current;
    const st = ScrollTrigger.create({
      trigger: triggerEl,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = self.progress;
        targetFloatFrameRef.current = p * (totalFrames - 1);

        if (fadeOverlayRef.current) {
          const fade = p > 0.85 ? Math.min(1, (p - 0.85) / 0.15) : 0;
          fadeOverlayRef.current.style.opacity = fade.toFixed(3);
        }
        if (hudRef.current) {
          hudRef.current.style.opacity = Math.max(0, 1 - p * 1.15).toFixed(3);
        }
        if (progressBarRef.current) {
          progressBarRef.current.style.width = `${Math.max(4, Math.round(p * 100))}%`;
        }
        if (progressTextRef.current) {
          progressTextRef.current.textContent = `Sequence ${Math.round(p * 100)}%`;
        }
      },
    });

    return () => {
      cancelled = true;
      window.removeEventListener("resize", resizeCanvas);
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
      st.kill();
    };
  }, [frames, totalFrames]);

  const trackHeightVh = Math.min(540, Math.max(360, Math.round(totalFrames * 2.8)));

  return (
    <section
      id="home"
      ref={containerRef}
      style={{ height: `${trackHeightVh}vh` }}
      className="relative w-full bg-[#FEFAE0]"
      aria-label="WELFIT GYM Cinematic Walkthrough"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#1F241B]">
        <canvas
          ref={canvasRef}
          className="block h-full w-full"
          aria-hidden="true"
        />

        {/* Warm vignette */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at center, transparent 48%, rgba(31,36,27,0.52) 100%)",
          }}
        />

        {/* Seamless fade into light #FEFAE0 Human Hero */}
        <div
          ref={fadeOverlayRef}
          className="pointer-events-none absolute inset-0 bg-[#FEFAE0]"
          style={{ opacity: 0 }}
        />

        {!initialReady && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#FEFAE0]">
            <span className="font-condensed text-4xl tracking-[0.22em] text-[#1F241B]">
              WELFIT GYM
            </span>
            <span className="mt-3 text-xs uppercase tracking-[0.35em] text-[#1F241B]/55">
              Loading Cinematic Experience
            </span>
          </div>
        )}

        <div
          ref={hudRef}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col justify-end px-6 pb-10 sm:px-12 sm:pb-12"
        >
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-3 flex items-center gap-3">
                <span className="inline-block h-[2px] w-8 bg-[#D4A373]" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#FAEDCD]">
                  WELFIT ARCHITECTURAL EXPERIENCE
                </span>
              </div>
              <h1 className="font-display text-4xl uppercase leading-[0.95] tracking-tight text-[#FEFAE0] sm:text-6xl md:text-7xl">
                ENTER THE ARENA.
              </h1>
              <p className="mt-2 max-w-md text-xs uppercase tracking-[0.2em] text-[#FEFAE0]/80 sm:text-sm">
                Scroll to move through the floor — reverse anytime.
              </p>
            </div>

            <div className="flex items-center gap-6">
              <div className="flex flex-col items-start sm:items-end">
                <span
                  ref={progressTextRef}
                  className="text-[10px] uppercase tracking-[0.28em] text-[#FEFAE0]/70"
                >
                  Sequence 0%
                </span>
                <div className="mt-2 h-[2px] w-32 overflow-hidden bg-[#FEFAE0]/25">
                  <div
                    ref={progressBarRef}
                    className="h-full bg-[#D4A373]"
                    style={{ width: "4%" }}
                  />
                </div>
                {loadProgress < 100 && (
                  <span className="mt-1.5 text-[10px] uppercase tracking-[0.22em] text-[#FEFAE0]/50">
                    Buffering frames {loadProgress}%
                  </span>
                )}
              </div>

              <a
                href="#hero"
                className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-[#FEFAE0]/35 bg-[#1F241B]/75 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FEFAE0] backdrop-blur-md transition hover:border-[#D4A373] hover:text-[#D4A373]"
              >
                <span>Scroll</span>
                <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#D4A373]" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
