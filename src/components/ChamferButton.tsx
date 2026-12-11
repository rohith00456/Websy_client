"use client";

import type { ReactNode } from "react";

interface ChamferButtonProps {
  href?: string;
  onClick?: () => void;
  children: ReactNode;
  accent?: "bronze" | "olive" | "volt" | "crimson";
  size?: "md" | "lg";
  className?: string;
}

export default function ChamferButton({
  href,
  onClick,
  children,
  accent = "bronze",
  size = "md",
  className = "",
}: ChamferButtonProps) {
  const floodColor =
    accent === "olive" ? "#CCD5AE" : "#D4A373";
  const heightClass =
    size === "lg" ? "h-[52px] w-full max-w-[260px] sm:w-auto sm:min-w-[240px] px-7" : "h-[48px] min-w-[205px] sm:min-w-[220px] px-6";

  const content = (
    <span
      className={`group relative inline-flex items-center justify-center overflow-visible ${heightClass} ${className}`}
    >
      <svg
        viewBox="0 0 220 50"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <clipPath id={`chamfer-clip-${accent}`}>
            <path d="M220 42L212.932 50H0V0H220V42Z" />
          </clipPath>
        </defs>
        <path
          d="M220 42L212.932 50H0V0H220V42Z"
          fill="#1F241B"
        />
        <g clipPath={`url(#chamfer-clip-${accent})`}>
          <rect
            x="0"
            y="0"
            width="220"
            height="50"
            fill={floodColor}
            className="origin-left scale-x-0 transition-transform duration-300 ease-[cubic-bezier(0.33,0,0,1)] group-hover:scale-x-100"
          />
        </g>
        <path
          d="M220 42L212.932 50H0V0H220V42Z"
          fill="none"
          stroke={floodColor}
          strokeOpacity="0.45"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M205 49.5H213L219.5 42V36M212 0.5H219.5V7M8 0.5H0.5V7M7.5 49.5H0.5V42.5"
          fill="none"
          stroke={floodColor}
          strokeWidth="1.2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <span className="relative z-10 flex items-center justify-center gap-4 text-xs font-bold uppercase tracking-[0.2em] text-[#FEFAE0] transition-colors duration-250 group-hover:text-[#1F241B]">
        <span>{children}</span>
        <svg
          viewBox="0 0 13.7071 10.7071"
          aria-hidden="true"
          className="h-2.5 w-3.5 transition-transform duration-150 group-hover:translate-x-1"
          fill="none"
        >
          <path
            d="M0 5.35355H13M8 10.3536L13 5.35355L8 0.353553"
            stroke="currentColor"
            strokeWidth="1.4"
          />
        </svg>
      </span>
    </span>
  );

  if (href) {
    return (
      <a href={href} className="inline-block focus:outline-none">
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} className="inline-block focus:outline-none">
      {content}
    </button>
  );
}
