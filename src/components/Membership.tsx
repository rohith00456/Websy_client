"use client";

import { useState } from "react";
import { ArrowUpRight, Check, X } from "lucide-react";
import { MEMBERSHIP_PLANS, type MembershipPlan } from "@/data/siteContent";

export default function Membership() {
  const [selectedPlan, setSelectedPlan] = useState<MembershipPlan | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleOpen = (plan: MembershipPlan) => {
    setSubmitted(false);
    setSelectedPlan(plan);
  };

  return (
    <section
      id="membership"
      className="relative overflow-hidden border-t border-[#1F241B]/10 bg-[#E9EDC9] py-24 sm:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[760px] -translate-x-1/2 rounded-full opacity-45 blur-[140px]"
        style={{
          background:
            "radial-gradient(circle, rgba(212,163,115,0.45) 0%, rgba(233,237,201,0) 70%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-10">
        <div className="mb-14 flex flex-col justify-between gap-6 border-b border-[#1F241B]/12 pb-10 lg:flex-row lg:items-end">
          <div>
            <span className="mb-3 block text-[11px] font-bold uppercase tracking-[0.32em] text-[#9C6B3B]">
              MEMBERSHIP PASSES
            </span>
            <h2 className="font-display text-5xl uppercase leading-[0.92] tracking-tight text-[#1F241B] sm:text-6xl lg:text-7xl">
              INVEST IN YOUR
              <br />
              <span className="text-[#9C6B3B]">STRONGER SELF.</span>
            </h2>
          </div>

          <p className="max-w-md text-xs uppercase leading-relaxed tracking-[0.18em] text-[#1F241B]/60">
            Flexible training passes tailored to your performance cycle.
          </p>
        </div>

        {/* 4 Membership Tiers */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          {MEMBERSHIP_PLANS.map((plan) => (
            <article
              key={plan.id}
              className={`relative flex flex-col justify-between p-8 transition duration-300 ${
                plan.featured
                  ? "border-2 border-[#D4A373] bg-[#FAEDCD] shadow-xl"
                  : "border border-[#1F241B]/12 bg-[#FEFAE0] hover:border-[#D4A373]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#1F241B]/55">
                    {plan.cadence}
                  </span>
                  {plan.badge && (
                    <span className="bg-[#D4A373] px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.18em] text-[#1F241B]">
                      {plan.badge}
                    </span>
                  )}
                </div>

                <h3 className="mt-4 font-display text-3xl uppercase leading-none text-[#1F241B]">
                  {plan.name}
                </h3>

                <div className="mt-6 border-y border-[#1F241B]/12 py-5">
                  <span className="inline-flex items-baseline gap-1 font-display text-4xl tracking-tight text-[#9C6B3B]">
                    {plan.pricePlaceholder.startsWith("₹") ? (
                      <>
                        <span className="font-sans text-3xl font-extrabold">₹</span>
                        <span>{plan.pricePlaceholder.slice(1)}</span>
                      </>
                    ) : (
                      plan.pricePlaceholder
                    )}
                  </span>
                  <span className="mt-1 block text-[10px] uppercase tracking-[0.22em] text-[#1F241B]/45">
                    Standard Membership Rate
                  </span>
                </div>

                <p className="mt-5 text-sm leading-relaxed text-[#1F241B]/75">
                  {plan.summary}
                </p>

                <ul className="mt-6 space-y-3">
                  {plan.perks.map((perk) => (
                    <li
                      key={perk}
                      className="flex items-start gap-2.5 text-xs leading-relaxed text-[#1F241B]/80"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9C6B3B]" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleOpen(plan)}
                className={`mt-8 inline-flex w-full items-center justify-center gap-2 px-5 py-4 text-xs font-extrabold uppercase tracking-[0.2em] transition ${
                  plan.featured
                    ? "bg-[#1F241B] text-[#FEFAE0] hover:bg-[#D4A373] hover:text-[#1F241B]"
                    : "bg-[#CCD5AE] text-[#1F241B] hover:bg-[#D4A373]"
                }`}
              >
                <span>GET YOUR MEMBERSHIP</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </article>
          ))}
        </div>
      </div>

      {/* Interactive Membership Inquiry Modal */}
      {selectedPlan && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="membership-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F241B]/70 p-4 backdrop-blur-md"
          onClick={() => setSelectedPlan(null)}
        >
          <div
            className="relative w-full max-w-lg border border-[#CCD5AE] bg-[#FEFAE0] p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedPlan(null)}
              aria-label="Close membership form"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center bg-[#E9EDC9] text-[#1F241B] transition hover:bg-[#D4A373]"
            >
              <X className="h-4 w-4" />
            </button>

            <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#9C6B3B]">
              WELFIT GYM INQUIRY
            </span>
            <h3
              id="membership-modal-title"
              className="mt-2 font-display text-3xl uppercase text-[#1F241B]"
            >
              {selectedPlan.name}
            </h3>
            <p className="mt-1 text-sm font-semibold text-[#9C6B3B]">
              {selectedPlan.pricePlaceholder}
            </p>

            {submitted ? (
              <div className="mt-6 border border-[#CCD5AE] bg-[#E9EDC9] p-5 text-sm leading-relaxed text-[#1F241B]">
                Inquiry preview captured for <strong>{selectedPlan.name}</strong>.
                Connect this form handler to your booking backend or WhatsApp /
                CRM endpoint when deploying live.
              </div>
            ) : (
              <form
                className="mt-6 space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  setSubmitted(true);
                }}
              >
                <div>
                  <label className="mb-1.5 block text-[11px] uppercase tracking-[0.2em] text-[#1F241B]/65">
                    Full Name
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="Your name"
                    className="w-full border border-[#CCD5AE] bg-[#FAEDCD]/50 px-4 py-3 text-sm text-[#1F241B] placeholder:text-[#1F241B]/40 focus:border-[#D4A373] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] uppercase tracking-[0.2em] text-[#1F241B]/65">
                    Email or Phone
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="you@example.com"
                    className="w-full border border-[#CCD5AE] bg-[#FAEDCD]/50 px-4 py-3 text-sm text-[#1F241B] placeholder:text-[#1F241B]/40 focus:border-[#D4A373] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-[#D4A373] py-3.5 text-xs font-extrabold uppercase tracking-[0.22em] text-[#1F241B] transition hover:bg-[#1F241B] hover:text-[#FEFAE0]"
                >
                  RESERVE CONSULTATION
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
