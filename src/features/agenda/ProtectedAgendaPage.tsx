import PageHeader from "@/components/shared/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusIcon } from "lucide-react";
import Link from "next/link";

export default function ProtectedAgendaPage() {
  return (
    <main className="flex-1">
      <div className="mx-auto min-h-screen max-w-4xl">
        <PageHeader
          backHref="/menu"
          title="Agenda Kegiatan"
          description="Lihat jadwal & kalender kegiatan  RPTRA"
        />

        {/* TOP HEADER ROW: TITLE ON LEFT, CREATE BUTTON ON RIGHT */}
        <Card className="rounded-none">
          <CardHeader>
            <CardTitle>asas</CardTitle>
          </CardHeader>
          <CardContent>asas</CardContent>
        </Card>
      </div>
    </main>
  );
}
