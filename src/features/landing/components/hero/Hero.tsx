import { Suspense } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPinIcon } from "lucide-react";
import { getHeroActivities } from "../../actions/heroActions";
import { getLiveStatus } from "../../api/getLiveStatus";
import { KegiatanGridSkeleton, ParkStatusBadgeSkeleton } from "../Skeleton";
import Activities from "./Activities";

export type HeroData = {
  status: Awaited<ReturnType<typeof getLiveStatus>>;
  activity: Awaited<ReturnType<typeof getHeroActivities>>;
};

export default async function Hero() {
  const dataPromise: Promise<HeroData> = Promise.all([getLiveStatus(), getHeroActivities()]).then(
    ([status, activity]) => ({ status, activity }),
  );

  return (
    <section id="hero" className="mx-auto flex w-full max-w-7xl flex-col">
      <div className="grid grid-cols-1 items-center gap-5 px-4 py-4 sm:px-6 lg:grid-cols-2 lg:gap-x-8 lg:gap-y-6 lg:px-8 lg:py-6">
        <div className="space-y-2.5 sm:space-y-3">
          <Suspense fallback={<ParkStatusBadgeSkeleton />}>
            <TamanStatus promise={dataPromise} />
          </Suspense>

          <h1 className="text-3xl leading-[1.08] font-semibold tracking-tight sm:text-4xl lg:text-5xl">
            Taman RPTRA
            <br />
            Cibubur{" "}
            <Button asChild variant="outline">
              <a href="https://maps.google.com/?q=RPTRA+Cibubur" target="_blank" rel="noreferrer">
                <MapPinIcon className="size-4" />
                Lokasi
              </a>
            </Button>
          </h1>
        </div>

        <div className="overflow-hidden rounded-2xl">
          <Image
            src="/images/hero.png"
            alt="Hero Image"
            width={1920}
            height={1080}
            loading="eager"
            className="h-48 w-full object-cover sm:h-60 lg:h-120"
          />
        </div>

        <div className="lg:col-span-2">
          <h2 className="font-mono text-2xl">Kegiatan</h2>
          <Suspense fallback={<KegiatanGridSkeleton />}>
            <Activities promise={dataPromise} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}

async function TamanStatus({ promise }: { promise: Promise<HeroData> }) {
  const { status } = await promise;
  return (
    <Badge variant={status.isOpen ? "default" : "destructive"}>
      {status.isOpen ? "Taman buka" : "Taman tutup"}
    </Badge>
  );
}
