import PageHeader from "@/components/shared/PageHeader";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import AgendaFilterSection from "./components/filter/AgendaFilterSection";
import { AgendaProtectedAdapter } from "./components/adapter/AgendaProtectedAdapter";
import { Button } from "@/components/ui/button";
import {
  ProtectedAgendaSearch,
  protectedAgendaSearchParamsCache,
} from "./params/protectedAgendaParams";
import { Suspense } from "react";
import getAgendas from "./api/_services";
import { cookies } from "next/headers";
import { Skeleton } from "@/components/ui/skeleton";

export default async function ProtectedAgendaPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const searchParamsParse =
    await protectedAgendaSearchParamsCache.parse(searchParams);
  const suspenseKey = JSON.stringify(searchParamsParse);

  return (
    <main className="flex-1">
      <div className="mx-auto min-h-screen max-w-4xl">
        <PageHeader
          backHref="/menu"
          title="Agenda Kegiatan"
          description="Lihat jadwal & kalender kegiatan RPTRA"
        />

        <Card className="rounded-none">
          <CardHeader>
            <CardTitle>
              <AgendaFilterSection searchParams={searchParamsParse} />
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Suspense key={suspenseKey} fallback={<ListAgendasSkeleton />}>
              <ListAgendas searchParams={searchParamsParse} />
            </Suspense>
          </CardContent>
          <CardFooter className="justify-end">
            <div className="flex justify-center gap-2">
              <Button variant="outline">Selanjutnya</Button>
              <Button variant="outline"> Selanjutnya</Button>
            </div>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}

async function ListAgendas({
  searchParams,
}: {
  searchParams: ProtectedAgendaSearch;
}) {
  const cookieStore = await cookies();
  const agendas = await getAgendas(searchParams, cookieStore);
  return (
    <>
      {[1, 2, 3].map((v) => (
        <AgendaProtectedAdapter key={v} />
      ))}
    </>
  );
}

function ListAgendasSkeleton() {
  return (
    <>
      {[1, 2, 3].map((v) => (
        <Skeleton key={v} className="h-25 w-full rounded-md" />
      ))}
    </>
  );
}
