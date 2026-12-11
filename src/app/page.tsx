import Navbar from "@/components/Navbar";
import ScrollVideo from "@/components/ScrollVideo";
import StickyStack from "@/components/StickyStack";
import HumanHero from "@/components/HumanHero";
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
import { getGymVideoFrames } from "@/lib/frames";

export default function HomePage() {
  const frames = getGymVideoFrames();

  return (
    <main className="relative min-h-screen bg-[#FEFAE0] text-[#1F241B]">
      <Navbar />
      <ScrollVideo frames={frames} />
      <StickyStack
        layers={[
          <HumanHero key="hero" />,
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
