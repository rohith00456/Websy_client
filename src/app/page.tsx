import ScrollNavbar from "@/components/ScrollNavbar";
import StickyStack from "@/components/StickyStack";
import HumanHero from "@/components/HumanHero";
import HeroShowcase from "@/components/HeroShowcase";
import MoveLimits from "@/components/MoveLimits";
import Philosophy from "@/components/Philosophy";
import MotivationStrip from "@/components/MotivationStrip";
import Programs from "@/components/Programs";
import Equipment from "@/components/Equipment";
import Trainers from "@/components/Trainers";
import Membership from "@/components/Membership";
import Testimonials from "@/components/Testimonials";
import FinalCTA from "@/components/FinalCTA";
import Footer from "@/components/Footer";

export default function HomePage() {
  return (
    <main className="relative min-h-screen bg-[#FEFAE0] text-[#1F241B]">
      <ScrollNavbar />
      <StickyStack
        layers={[
          <HumanHero key="hero" />,
          <HeroShowcase key="showcase" />,
          <MoveLimits key="limits" />,
          <Philosophy key="philosophy" />,
        ]}
      />
      <MotivationStrip />
      <Programs />
      <Equipment />
      <Trainers />
      <Membership />
      <Testimonials />
      <FinalCTA />
      <Footer />
    </main>
  );
}
