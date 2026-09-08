import PageHeader from "@/components/shared/PageHeader";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import AgendaFilterSection from "./components/filter/AgendaFilterSection";
import { getCurrentUser } from "../auth/lib/getUser";
import { AgendaProtectedAdapter } from "./components/adapter/AgendaProtectedAdapter";
import { Button } from "@/components/ui/button";
import { protectedAgendaSearchParamsCache } from "./params/protectedAgendaParams";

export default async function ProtectedAgendaPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const user = await getCurrentUser();
  const isAdmin = user?.app_metadata.role === "admin";
  const searchParamss =
    await protectedAgendaSearchParamsCache.parse(searchParams);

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
              <AgendaFilterSection
                isAdmin={isAdmin}
                searchParams={searchParamss}
              />
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[1, 2, 3].map((v) => (
              <AgendaProtectedAdapter key={v} />
            ))}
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
