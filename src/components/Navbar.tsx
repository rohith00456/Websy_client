"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#philosophy" },
  { label: "Programs", href: "#programs" },
  { label: "Trainers", href: "#trainers" },
  { label: "Membership", href: "#membership" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-[#1F241B]/10 bg-[#FEFAE0]/92 backdrop-blur-md"
          : "bg-gradient-to-b from-[#FEFAE0]/85 via-[#FEFAE0]/45 to-transparent"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-10">
        {/* Left: WELFIT GYM Logo */}
        <a
          href="#home"
          className="group flex items-center gap-3 focus:outline-none"
        >
          <span className="flex h-8 w-8 items-center justify-center border border-[#D4A373] bg-[#FAEDCD] text-[#1F241B] transition group-hover:bg-[#D4A373] group-hover:text-[#FEFAE0]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4 w-4"
              stroke="currentColor"
              strokeWidth="2.4"
            >
              <path d="M4 7l3.5 10L12 8l4.5 9L20 7" />
            </svg>
          </span>
          <span className="font-condensed text-2xl tracking-[0.14em] text-[#1F241B]">
            WELFIT <span className="text-[#9C6B3B]">GYM</span>
          </span>
        </a>

        {/* Center Navigation */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-xs font-semibold uppercase tracking-[0.22em] text-[#1F241B]/75 transition hover:text-[#9C6B3B]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right: JOIN NOW button */}
        <div className="hidden items-center md:flex">
          <a
            href="#membership"
            className="inline-flex items-center justify-center bg-[#D4A373] px-6 py-2.5 text-xs font-bold uppercase tracking-[0.2em] text-[#1F241B] transition hover:bg-[#1F241B] hover:text-[#FEFAE0]"
          >
            JOIN NOW
          </a>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          className="inline-flex h-10 w-10 items-center justify-center border border-[#1F241B]/20 bg-[#FAEDCD] text-[#1F241B] transition hover:border-[#D4A373] md:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="border-t border-[#1F241B]/10 bg-[#FEFAE0]/96 px-6 py-6 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-4" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="border-b border-[#1F241B]/10 pb-3 text-sm font-semibold uppercase tracking-[0.22em] text-[#1F241B]/85 transition hover:text-[#9C6B3B]"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#membership"
              onClick={() => setMenuOpen(false)}
              className="mt-2 inline-flex items-center justify-center bg-[#D4A373] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.22em] text-[#1F241B] transition hover:bg-[#1F241B] hover:text-[#FEFAE0]"
            >
              JOIN NOW
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
