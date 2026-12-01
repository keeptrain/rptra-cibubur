import { Suspense } from "react";
import PageHeader from "@/components/shared/PageHeader";
import DetailAgendaSkeleton from "../components/skeleton/DetailAgendaSkeleton";
import { AgendaDetailContent } from "../components/shared/DetailAgendaContent";
import DetailAgendaActions from "../components/DetailAgendaActions";
import AttendeesSection from "../components/management/AttendeesSection";

interface DetailAgendaPageProps {
  params: Promise<{ id?: string }>;
}

export default async function DetailAgendaPage({
  params,
}: DetailAgendaPageProps) {
  const { id } = await params;
  const targetId = id || "";

  return (
    <main className="flex-1">
      <div className="mx-auto max-w-4xl">
        <PageHeader
          title="Rincian Agenda Kegiatan"
          description="Informasi rincian acara dan status pelaksanaan kegiatan RPTRA"
          backHref="/manajemen-agenda"
        />

        {/* REACT SUSPENSE BOUNDARY WITH SKELETON FALLBACK */}
        <Suspense fallback={<DetailAgendaSkeleton />}>
          <div className="space-y-6 rounded-xl border border-zinc-200 bg-white p-6 text-left shadow-2xs sm:p-8">
            <AgendaDetailContent
              id={targetId}
              renderActions={(agenda) => (
                <div className="space-y-6">
                  <AttendeesSection agendaId={agenda.id} />
                  <DetailAgendaActions id={agenda.id} status={agenda.status} />
                </div>
              )}
            />
          </div>
        </Suspense>
      </div>
    </main>
  );
}
