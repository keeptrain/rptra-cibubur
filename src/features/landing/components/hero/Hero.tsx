import { Suspense } from "react";
import { getHeroActivities } from "../../actions/heroActions";
import HeroBottom from "./HeroBottom";
import HeroTop from "./HeroTop";
import ParkLiveStatus from "./ParkLiveStatus";
import { ParkLiveStatusSkeleton, HeroBottomSkeleton } from "../Skeleton";
import { getLiveStatus } from "../../api/getLiveStatus";

export default async function Hero() {
  return (
    <section
      id="hero"
      className="mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-7xl flex-col p-4 lg:h-[calc(100vh-5rem)] lg:p-8"
    >
      <div className="flex h-full w-full flex-col overflow-hidden rounded-2xl border border-emerald-200/80 bg-[#F4FBF7] text-emerald-950 shadow-2xl shadow-emerald-950/5">
        <HeroTop />
        <Suspense fallback={<HeroFallback />}>
          <SuspendedComponent />
        </Suspense>
      </div>
    </section>
  );
}

async function SuspendedComponent() {
  const [status, activity] = await Promise.all([getLiveStatus(), getHeroActivities()]);
  return (
    <>
      <ParkLiveStatus status={status} />
      <HeroBottom activity={activity} />
    </>
  );
}

function HeroFallback() {
  return (
    <>
      <ParkLiveStatusSkeleton />
      <HeroBottomSkeleton />
    </>
  );
}
