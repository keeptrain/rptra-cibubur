import FacilitiesSection from "@/features/landing/components/FacilitiesSection";
import Hero from "@/features/landing/components/hero/Hero";
import HighlightTicker from "@/features/landing/components/HighlightTicker";
import SocialFollowSection from "@/features/landing/components/SocialFollowSection";

export default function MainPage() {
  return (
    <main className="flex flex-1 flex-col bg-neutral-50">
      <Hero />
      <FacilitiesSection />
      <HighlightTicker />
      <SocialFollowSection />
    </main>
  );
}
