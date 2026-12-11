const MOTIVATION_PHRASE =
  "STAY ACTIVE ✦ BUILD STRENGTH ✦ FIND BALANCE ✦ KEEP MOVING ✦ FEEL STRONG ✦ ";

export default function MotivationStrip() {
  return (
    <section
      aria-label="WELFIT Motivation Banner"
      className="relative w-full overflow-hidden border-y border-[#1F241B]/12 bg-[#CCD5AE] py-4 sm:py-5"
    >
      <div className="marquee-track flex w-max animate-marquee whitespace-nowrap">
        <span className="font-condensed text-2xl tracking-[0.14em] text-[#1F241B] sm:text-3xl md:text-4xl">
          {MOTIVATION_PHRASE.repeat(4)}
        </span>
        <span
          aria-hidden="true"
          className="font-condensed text-2xl tracking-[0.14em] text-[#1F241B] sm:text-3xl md:text-4xl"
        >
          {MOTIVATION_PHRASE.repeat(4)}
        </span>
      </div>
    </section>
  );
}
