"use client";

import { useRef } from "react";
import { CONTACT_PLACEHOLDERS } from "@/data/siteContent";
import SpringText from "@/components/SpringText";
import { SPRINGS, useInViewGate } from "@/lib/motion";

const FOOTER_LINKS = [
  { label: "About", href: "#philosophy" },
  { label: "Programs", href: "#programs" },
  { label: "Membership", href: "#membership" },
  { label: "Trainers", href: "#trainers" },
];

export default function Footer() {
  const footerRef = useRef<HTMLElement | null>(null);
  const inView = useInViewGate(footerRef, { threshold: 0.15, once: true });

  return (
    <footer
      ref={footerRef}
      className="border-t border-[#1F241B]/10 bg-[#E9EDC9] py-16 text-[#1F241B]"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-12 border-b border-[#1F241B]/12 pb-12 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <a href="#home" className="inline-flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center border border-[#D4A373] bg-[#FEFAE0] text-[#1F241B]">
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

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#1F241B]/70">
              Train Smarter. Live Stronger. A modern performance club built for
              strength, athletic conditioning, and lasting discipline.
            </p>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#9C6B3B]">
              EXPLORE
            </h3>
            <ul className="mt-4 space-y-3 text-sm uppercase tracking-[0.14em] text-[#1F241B]/80">
              {FOOTER_LINKS.map((item, idx) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="inline-block transition hover:text-[#9C6B3B]"
                  >
                    <SpringText
                      text={item.label}
                      by="letter"
                      stagger={22}
                      delay={idx * 65}
                      config={SPRINGS.ITEM}
                      active={inView}
                      mode="once"
                      gapEm={0.04}
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Social Column */}
          <div className="md:col-span-4">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#9C6B3B]">
              CONTACT
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#1F241B]/75">
              <li>{CONTACT_PLACEHOLDERS.address}</li>
              <li>{CONTACT_PLACEHOLDERS.phone}</li>
              <li>{CONTACT_PLACEHOLDERS.email}</li>
              <li className="text-xs text-[#1F241B]/50">
                {CONTACT_PLACEHOLDERS.hours}
              </li>
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-semibold uppercase tracking-[0.2em]">
              <a
                href={CONTACT_PLACEHOLDERS.instagram}
                target="_blank"
                rel="noreferrer"
                className="border border-[#1F241B]/20 bg-[#FEFAE0] px-3.5 py-2 text-[#1F241B]/85 transition hover:border-[#D4A373] hover:bg-[#D4A373]"
              >
                Instagram
              </a>
              <a
                href={CONTACT_PLACEHOLDERS.facebook}
                target="_blank"
                rel="noreferrer"
                className="border border-[#1F241B]/20 bg-[#FEFAE0] px-3.5 py-2 text-[#1F241B]/85 transition hover:border-[#D4A373] hover:bg-[#D4A373]"
              >
                Facebook
              </a>
              <a
                href={CONTACT_PLACEHOLDERS.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="border border-[#1F241B]/20 bg-[#FEFAE0] px-3.5 py-2 text-[#1F241B]/85 transition hover:border-[#D4A373] hover:bg-[#D4A373]"
              >
                WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 text-xs uppercase tracking-[0.2em] text-[#1F241B]/50 sm:flex-row sm:items-center">
          <span>
            &copy; {new Date().getFullYear()} WELFIT GYM. ALL RIGHTS RESERVED.
          </span>
          <span>EDITABLE CONTACT &amp; SOCIAL PLACEHOLDERS</span>
        </div>
      </div>
    </footer>
  );
}
