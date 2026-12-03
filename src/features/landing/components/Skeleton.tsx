import { Skeleton } from "@/components/ui/skeleton";

export function ParkLiveStatusSkeleton() {
  // Struktur & ukuran disamakan dengan ParkLiveStatus agar tidak ada layout shifting
  return (
    <div className="w-full border-t border-emerald-200/70 bg-white/90">
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3 sm:px-8">
        <div className="flex items-center gap-4">
          <Skeleton className="size-2.5 rounded-full" />
          <div className="flex flex-col gap-px sm:flex-row sm:items-center sm:gap-2">
            <Skeleton className="h-5 w-44 sm:h-6 sm:w-72" />
            <Skeleton className="h-5 w-28 sm:hidden" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function AgendaTerdekatSkeleton() {
  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <Skeleton className="h-5 w-32 bg-white/20" />
        <Skeleton className="h-4 w-48 bg-white/20" />
      </div>
      <Skeleton className="h-9 w-32 rounded-full bg-white/20" />
    </div>
  );
}

export function KegiatanTerakhirSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-5 w-32" />
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-4 w-24" />
    </div>
  );
}

export function ParkStatusBadgeSkeleton() {
  // Meniru ukuran Badge (h-5, rounded-full) agar tidak ada layout shifting
  return <Skeleton className="h-5 w-24 rounded-full" />;
}

export function KegiatanGridSkeleton() {
  // Meniru struktur grid "Kegiatan" (Terdekat / Terakhir) agar tidak ada layout shifting
  return (
    <div className="grid grid-cols-2 divide-x divide-emerald-200/80">
      {[0, 1].map((idx) => (
        <div key={idx} className={`min-h-24 space-y-1 py-4 ${idx === 0 ? "pr-6" : "px-6"}`}>
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ))}
    </div>
  );
}

export function HeroBottomSkeleton() {
  // Struktur & ukuran disamakan dengan HeroBottom agar tidak ada layout shifting
  return (
    <div className="grid shrink-0 grid-cols-1 divide-y divide-emerald-100 border-t border-emerald-200/70 bg-white md:grid-cols-3 md:divide-x md:divide-y-0">
      {/* Agenda Terdekat */}
      <div className="relative flex flex-col justify-between overflow-hidden bg-linear-to-b from-emerald-600 via-teal-700 to-emerald-800 p-5 sm:p-6 lg:p-8">
        <div className="relative z-10 flex items-center gap-2">
          <Skeleton className="size-5 rounded-md bg-white/20 sm:size-6" />
          <Skeleton className="h-6 w-32 rounded-full bg-white/20" />
        </div>
        <div className="space-y-1 pt-1">
          <Skeleton className="h-5 w-3/4 bg-white/20 sm:h-6" />
          <Skeleton className="h-10 w-full bg-white/20" />
        </div>
        <div className="pt-3">
          <Skeleton className="h-8 w-28 rounded-lg bg-white/20" />
        </div>
      </div>

      {/* Kegiatan Terakhir */}
      <div className="flex flex-col justify-between p-5 sm:space-y-4 sm:p-6 lg:p-8">
        <div className="flex items-center gap-2">
          <Skeleton className="size-5 sm:size-6" />
          <Skeleton className="h-4 w-36" />
        </div>
        <div className="space-y-1">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-5 w-1/2" />
        </div>
        <Skeleton className="h-8 w-28" />
      </div>

      {/* Peta lokasi */}
      <div className="relative flex min-h-48 flex-col justify-end overflow-hidden bg-[#072B22] p-0">
        <div className="relative z-10 flex h-full flex-1 flex-col justify-end p-5 sm:p-6">
          <div className="rounded-xl border border-white/40 bg-white/90 p-2 shadow-lg backdrop-blur-md">
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-9 w-32" />
              <Skeleton className="h-8 w-16" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
