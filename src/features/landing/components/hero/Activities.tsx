import { Button } from "@/components/ui/button";
import { HeroAgenda } from "../../actions/service";
import { HeroData } from "./Hero";
import Link from "next/link";
import { ArrowUpRightIcon } from "lucide-react";

export default async function Activities({ promise }: { promise: Promise<HeroData> }) {
  const { activity } = await promise;
  return (
    <div className="grid divide-y md:grid-cols-2 md:divide-x md:divide-y-0">
      <div className="min-h-24 space-y-1 py-2 pr-6">
        {/* Agenda Terdekat */}
        <span className="font-mono text-xs tracking-wide uppercase">Terdekat</span>
        {!activity.nearest && <NearestAgenda agenda={activity.nearest} />}
      </div>
      <div className="min-h-24 space-y-1 py-2 md:px-6">
        {/* Agenda Terdekat */}
        <span className="font-mono text-xs tracking-wide uppercase">Terakhir</span>
        {!activity.nearest && <LatestAgenda agenda={activity.latest} />}
      </div>
    </div>
  );
}

function NearestAgenda({ agenda }: { agenda: HeroAgenda | null }) {
  if (!agenda) {
    return (
      <div className="flex flex-col justify-end">
        <p className="text-sm">Belum ada nih...</p>
        <p className="mt-1 text-sm">Taman lagi jeda — yuk jadi yang pertama usul kegiatan!</p>
        <div className="mt-4 flex flex-wrap justify-start gap-2">
          <Button asChild size="sm">
            <Link href="/ajukan-kegiatan">Ajukan Ide</Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href="/agenda">
              Explore Agenda <ArrowUpRightIcon className="size-4" />
            </Link>
          </Button>
        </div>
      </div>
    );
  }
  return (
    <>
      <div className="space-y-1 pt-1">
        <h3 className="line-clamp-2 text-base leading-tight font-semibold text-white sm:text-lg">
          {agenda.title}
        </h3>
        <p className="text-sm text-white/90">
          {agenda.formattedDate} • {agenda.startTime} - {agenda.endTime} WIB <br />{" "}
          {agenda.location}
        </p>
      </div>
      <div className="flex items-end pt-3">
        <Button asChild>
          <Link href={`/agenda/${agenda.id}`}>
            Lihat Detail <ArrowUpRightIcon className="size-4" />
          </Link>
        </Button>
      </div>
    </>
  );
}

function LatestAgenda({ agenda }: { agenda: HeroAgenda | null }) {
  if (!agenda) {
    return (
      <div className="flex flex-col justify-end">
        <p className="text-sm">Belum ada</p>
        <p className="mt-1 text-sm">-</p>
        <div className="mt-4 flex flex-wrap justify-start gap-2">
          <Button asChild size="sm" variant="outline">
            <Link href="/agenda">
              Riwayat Kegiatan <ArrowUpRightIcon className="size-4" />
            </Link>
          </Button>
        </div>
      </div>
    );
  }
  return (
    <>
      <div className="space-y-1 pt-1">
        <h3 className="line-clamp-2 text-base leading-tight font-semibold text-white sm:text-lg">
          {agenda.title}
        </h3>
        <p className="text-sm text-white/90">
          {agenda.formattedDate} • {agenda.startTime} - {agenda.endTime} WIB <br />{" "}
          {agenda.location}
        </p>
      </div>
      <div className="flex items-end pt-3">
        <Button asChild>
          <Link href={`/agenda/${agenda.id}`}>
            Lihat Detail <ArrowUpRightIcon className="size-4" />
          </Link>
        </Button>
      </div>
    </>
  );
}
