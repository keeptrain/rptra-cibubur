import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { CalendarIcon, MapPinIcon, UserIcon } from "lucide-react";
import Link from "next/link";
import type { ProtectedAgendaItem } from "../../api/_services";

interface AgendaProtectedAdapterProps {
  agenda: ProtectedAgendaItem;
}

function formatDay(dateStr: string) {
  const d = new Date(`${dateStr}T00:00:00+07:00`);
  if (Number.isNaN(d.getTime())) return { dayNum: "--", dayShort: "", time: "" };
  const dayNum = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
  }).format(d);
  const dayShort = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    weekday: "short",
  }).format(d);
  return { dayNum, dayShort };
}

export function AgendaProtectedAdapter({ agenda }: AgendaProtectedAdapterProps) {
  const { dayNum, dayShort } = formatDay(agenda.eventDate);

  return (
    <Card>
      <CardHeader className="hidden" />
      <CardContent className="flex justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-2">
          <Link
            href={`/agenda/${agenda.id}`}
            className="truncate text-base font-semibold hover:underline"
          >
            {agenda.title}
          </Link>
          <span className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPinIcon className="size-4 shrink-0" />
            <span className="truncate">{agenda.location}</span>
          </span>
          <span className="flex items-center gap-2 text-sm text-muted-foreground">
            <UserIcon className="size-4 shrink-0" />
            <span className="truncate">{agenda.organizer}</span>
          </span>
        </div>
        <div className="flex shrink-0 flex-col items-center rounded-xl border p-4 py-2 text-center">
          <span className="text-sm font-semibold">{dayNum}</span>
          <span className="text-sm text-muted-foreground">{dayShort}</span>
          <span className="flex items-center gap-1 text-sm text-muted-foreground">
            <CalendarIcon className="size-3" />
            {agenda.startTime?.slice(0, 5)} - {agenda.endTime?.slice(0, 5)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
