import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { getCurrentWibDateDetails } from "../utils/utils";
import {
  getUserAttendingAgendaIdsService,
  getAgendaAttendanceCountsService,
} from "../actions/_services";

export interface DashboardUserAgendaItem {
  id: string;
  title: string;
  time: string;
  location: string;
  isAttending: boolean;
  attendeeCount: number;
}

export async function getDashboardUserAgendas(): Promise<DashboardUserAgendaItem[]> {
  const cookieStore = await cookies();
  const supabase = await createClient(cookieStore);
  const wibDate = getCurrentWibDateDetails();

  const { data: dbAgendas } = await supabase
    .from("park_agendas")
    .select(
      `
      id,
      title,
      event_date,
      start_time,
      location
    `,
    )
    .is("deleted_at", null)
    .gte("event_date", wibDate.fullDate)
    .order("event_date", { ascending: true })
    .limit(20);

  if (!dbAgendas || dbAgendas.length === 0) {
    return [];
  }

  const agendaIds = dbAgendas.map((a) => a.id);
  const [attendingIds, counts] = await Promise.all([
    getUserAttendingAgendaIdsService(cookieStore),
    getAgendaAttendanceCountsService(agendaIds, cookieStore),
  ]);

  const attendingSet = new Set(attendingIds);

  return dbAgendas.map((agenda) => {
    const formattedDate = new Date(`${agenda.event_date}T00:00:00+07:00`).toLocaleDateString(
      "id-ID",
      {
        day: "2-digit",
        month: "short",
      },
    );

    return {
      id: agenda.id,
      title: agenda.title,
      time: `${formattedDate} ${agenda.start_time?.slice(0, 5) || "08:00"}`,
      location: agenda.location,
      isAttending: attendingSet.has(agenda.id),
      attendeeCount: counts[agenda.id] || 0,
    };
  });
}
