"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRightIcon,
  CalendarOffIcon,
  Clock,
  MapPin,
  SearchIcon,
  Users,
} from "lucide-react";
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
import AttendanceButton from "@/features/agenda/components/AttendanceButton";
import { DashboardUserAgendaItem } from "@/features/agenda/api/getDashboardUserAgendas";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";

export default function NearestAgendas({
  agendas,
}: {
  agendas: DashboardUserAgendaItem[];
}) {
  const [limit, setLimit] = useState("3");
  const [page, setPage] = useState(0);
  const perPage = Number(limit);
  const totalPages = Math.max(1, Math.ceil(agendas.length / perPage));
  const start = page * perPage;
  const visible = agendas.slice(start, start + perPage);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Agenda Terdekat </CardTitle>
        <div className="flex justify-between">
          <Button variant="link" size="sm" className="px-0" asChild>
            <Link href="/protected-agenda">Lihat semua agenda <ArrowUpRightIcon /></Link>
          </Button>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground text-xs">Tampilkan</span>
            <NativeSelect
              value={limit}
              onChange={(e) => {
                setLimit(e.target.value);
                setPage(0);
              }}
              size="sm"
              className="w-20"
            >
              <NativeSelectOption value="3">3</NativeSelectOption>
              <NativeSelectOption value="10">10</NativeSelectOption>
            </NativeSelect>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <InputGroup className="h-10 max-w-full sm:max-w-1/2">
          <InputGroupInput placeholder="Search..." />
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupAddon align="inline-end">12 hasil</InputGroupAddon>
        </InputGroup>
        {visible.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <CalendarOffIcon className="size-12 text-neutral-300" />
            <p className="text-muted-foreground py-6 text-xs">
              Belum ada agenda kegiatan mendatang.
            </p>
          </div>
        ) : (
          visible.map((item) => (
            <Card key={item.id} size="sm">
              <CardHeader>
                <CardTitle className="text-base hover:underline">
                  <Link href={item.id}>{item.title}</Link>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex justify-between">
                <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">
                  <span className="flex items-center gap-1">
                    <Clock className="size-3.5" /> {item.time}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <MapPin className="size-3.5" /> {item.location}
                  </span>
                </div>
                <AttendanceButton
                  agendaId={item.id}
                  isAttending={item.isAttending}
                />
              </CardContent>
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
  );
}
