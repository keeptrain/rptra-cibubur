import PageHeader from "@/components/shared/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import AgendaFilterTabs from "./components/filter/AgendaFilterTabs";
import AgendaFilterSearchAndSelectors from "./components/filter/AgendaFilterSearchAndSelectors";
import { AgendaProtectedAdapter } from "./components/adapter/AgendaProtectedAdapter";
import {
  ProtectedAgendaSearch,
  protectedAgendaSearchParamsCache,
} from "./params/protectedAgendaParams";
import { Suspense } from "react";
import { getAgendas } from "./actions/getAgendas";
import { Skeleton } from "@/components/ui/skeleton";

function buildPageHref(searchParams: ProtectedAgendaSearch, page: number) {
  const params = new URLSearchParams();
  params.set("tab", searchParams.tab);
  if (searchParams.q) params.set("q", searchParams.q);
  if (searchParams.month) params.set("month", searchParams.month);
  if (searchParams.year) params.set("year", searchParams.year);
  if (page > 1) params.set("page", String(page));
  return `/protected-agenda?${params.toString()}`;
}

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
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                <Suspense fallback={<TabsSkeleton />}>
                  <TabsWithCounts searchParams={searchParamsParse} />
                </Suspense>
              </div>
              <div className="mt-6">
                <AgendaFilterSearchAndSelectors
                  searchParams={searchParamsParse}
                />
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Suspense key={suspenseKey} fallback={<ListAgendasSkeleton />}>
              <ListAgendas searchParams={searchParamsParse} />
            </Suspense>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

async function TabsWithCounts({
  searchParams,
}: {
  searchParams: ProtectedAgendaSearch;
}) {
  const { counts } = await getAgendas(searchParams);
  return (
    <AgendaFilterTabs
      isAdmin={false}
      searchParams={searchParams}
      counts={counts}
    />
  );
}

async function ListAgendas({
  searchParams,
}: {
  searchParams: ProtectedAgendaSearch;
}) {
  const { items, total, page } = await getAgendas(searchParams);
  const totalPages = Math.max(1, Math.ceil(total / 10));

  if (items.length === 0) {
    return (
      <p className="text-muted-foreground py-10 text-center text-sm">
        Belum ada agenda pada filter ini. Coba ubah pencarian atau filter.
      </p>
    );
  }

  return (
    <>
      {items.map((agenda) => (
        <AgendaProtectedAdapter key={agenda.id} agenda={agenda} />
      ))}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <span className="text-muted-foreground text-xs">
            Hal {page} dari {totalPages}
          </span>
          <div className="flex justify-center gap-2">
            {page > 1 ? (
              <Button variant="outline" asChild>
                <Link
                  href={buildPageHref(searchParams, page - 1)}
                  prefetch={true}
                  scroll={false}
                >
                  Sebelumnya
                </Link>
              </Button>
            ) : (
              <Button variant="outline" disabled>
                Sebelumnya
              </Button>
            )}
            {page < totalPages ? (
              <Button variant="outline" asChild>
                <Link
                  href={buildPageHref(searchParams, page + 1)}
                  prefetch={true}
                  scroll={false}
                >
                  Selanjutnya
                </Link>
              </Button>
            ) : (
              <Button variant="outline" disabled>
                Selanjutnya
              </Button>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function TabsSkeleton() {
  return (
    <>
      {[1, 2, 3].map((v) => (
        <Skeleton key={v} className="h-19 w-full rounded-md" />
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
