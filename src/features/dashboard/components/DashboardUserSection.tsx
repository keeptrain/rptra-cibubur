"use client";

import { useState } from "react";
import Link from "next/link";
import { Clock, MapPin, Users } from "lucide-react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import DashboardMetrics from "./user/DashboardMetrics";
import AttendanceButton from "@/features/agenda/components/AttendanceButton";
import { DashboardUserAgendaItem } from "@/features/agenda/api/getDashboardUserAgendas";

interface DashboardUserSectionProps {
  agendas: DashboardUserAgendaItem[];
}

export default function DashboardUserSection({
  agendas,
}: DashboardUserSectionProps) {
  const [limit, setLimit] = useState("3");
  const [page, setPage] = useState(0);
  const perPage = Number(limit);
  const totalPages = Math.max(1, Math.ceil(agendas.length / perPage));
  const start = page * perPage;
  const visible = agendas.slice(start, start + perPage);

  const handleLimitChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLimit(e.target.value);
    setPage(0);
  };

  return (
    <div className="space-y-6">
      <DashboardMetrics />

      {/* Agenda Terdekat */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle>Agenda Terdekat</CardTitle>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground text-xs">Tampilkan</span>
            <NativeSelect
              value={limit}
              onChange={handleLimitChange}
              size="sm"
              className="w-20"
            >
              <NativeSelectOption value="3">3</NativeSelectOption>
              <NativeSelectOption value="10">10</NativeSelectOption>
            </NativeSelect>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {visible.length === 0 ? (
            <p className="text-muted-foreground py-6 text-center text-xs">
              Belum ada agenda kegiatan mendatang.
            </p>
          ) : (
            visible.map((item) => (
              <Card key={item.id} size="sm">
                <CardHeader>
                  <CardTitle className="text-base">{item.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">
                  <span className="flex items-center gap-1">
                    <Clock className="size-3.5" /> {item.time}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <MapPin className="size-3.5" /> {item.location}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 font-semibold text-emerald-600">
                    <Users className="size-3.5" /> {item.attendeeCount} Hadir
                  </span>
                </CardContent>
                <CardFooter className="gap-2">
                  <AttendanceButton
                    agendaId={item.id}
                    isAttending={item.isAttending}
                  />
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/agenda/${item.id}`}>Lihat Detail</Link>
                  </Button>
                </CardFooter>
              </Card>
            ))
          )}
        </CardContent>
        {agendas.length > 0 && (
          <CardFooter className="flex items-center justify-between">
            <span className="text-muted-foreground text-xs">
              Hal {page + 1} dari {totalPages}
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                Sebelum
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={page + 1 >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              >
                Selanjutnya
              </Button>
            </div>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}
