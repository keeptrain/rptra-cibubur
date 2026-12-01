import { unstable_cache } from "next/cache";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { WibDateDetails, getCurrentWibDateDetails } from "../utils/utils";
import { isEventTimePassed } from "../utils/isEventTimePassed";
import { SupabaseClient } from "@supabase/supabase-js";

export interface AgendaData {
  agendas: Array<{
    id: string;
    title: string;
    eventDate: string;
    startTime: string;
    endTime: string;
    location: string;
    organizer: string;
    description: string;
    status: "UPCOMING" | "COMPLETED";
  }>;
  serverWibToday: string;
  currentMonth: string;
  currentYear: string;
}

export interface AgendaMetrics {
  totalThisMonth: number;
  upcomingCount: number;
  completedCount: number;
  pendingCount: number;
}

/**
 * Core cached data fetching function for active agendas.
 * Accepts injected SupabaseClient instance and wibDate.
 */
export function getAgendaQuery(
  supabase: SupabaseClient,
  wibDate: WibDateDetails,
) {
  const {
    fullDate: serverWibToday,
    month: currentMonth,
    year: currentYear,
  } = wibDate;

  return unstable_cache(
    async (): Promise<AgendaData> => {
      try {
        const { data, error } = await supabase
          .from("park_agendas")
          .select(
            `
            id,
            title,
            eventDate:event_date,
            startTime:start_time,
            endTime:end_time,
            location,
            organizer,
            description,
            status
          `,
          )
          .is("deleted_at", null)
          .order("event_date", { ascending: false });

        if (error || !data) {
          console.error("Supabase Agenda Fetch Error:", error?.message);
          return {
            agendas: [],
            serverWibToday,
            currentMonth,
            currentYear,
          };
        }

        return {
          agendas: data as AgendaData["agendas"],
          serverWibToday,
          currentMonth,
          currentYear,
        };
      } catch (err) {
        console.error("Cache Fetch Error:", err);
        return {
          agendas: [],
          serverWibToday,
          currentMonth,
          currentYear,
        };
      }
    },
    [`park-agendas-list-${currentYear}-${currentMonth}`],
    {
      revalidate: 3600,
      tags: ["park-agendas", `park-agendas-${currentYear}-${currentMonth}`],
    },
  )();
}

/**
 * Reusable helper to compute monthly agenda metrics (total, upcoming, completed, pending).
 */
export function computeAgendaMetrics(
  agendas: AgendaData["agendas"],
  targetMonth: string,
  targetYear: string,
  overridePendingCount?: number,
): AgendaMetrics {
  const monthYearAgendas = agendas.filter((item) => {
    const itemYearMonth = item.eventDate.slice(0, 7);
    return itemYearMonth === `${targetYear}-${targetMonth}`;
  });

  const totalThisMonth = monthYearAgendas.length;
  const upcomingCount = monthYearAgendas.filter(
    (a) => a.status === "UPCOMING",
  ).length;
  const completedCount = monthYearAgendas.filter(
    (a) => a.status === "COMPLETED",
  ).length;

  const pendingCount =
    overridePendingCount !== undefined
      ? overridePendingCount
      : monthYearAgendas.filter(
          (a) =>
            a.status === "UPCOMING" &&
            isEventTimePassed(a.eventDate, a.endTime),
        ).length;

  return {
    totalThisMonth,
    upcomingCount,
    completedCount,
    pendingCount,
  };
}

export interface ProtectedAgendaItem {
  id: string;
  title: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  location: string;
  organizer: string;
  description: string;
  status: "UPCOMING" | "COMPLETED";
}

export interface ProtectedAgendaCounts {
  all: number;
  upcoming: number;
  completed: number;
  pending: number;
}

export interface ProtectedAgendaResult {
  items: ProtectedAgendaItem[];
  total: number;
  page: number;
  perPage: number;
  counts: ProtectedAgendaCounts;
}

export interface ProtectedAgendaFilters {
  tab: string;
  q: string;
  month: string;
  year: string;
  page: string;
}

const SELECT_FIELDS =
  "id, title, eventDate:event_date, startTime:start_time, endTime:end_time, location, organizer, description, status";

const PER_PAGE = 10;

interface CommonFilters {
  q: string;
  month: string;
  year: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function applyCommonFilters(query: any, { q, month, year }: CommonFilters) {
  // month/year kosong = tanpa filter tanggal (tampilkan semua).
  if (month) {
    const y = year || String(new Date().getFullYear());
    query = query.gte("event_date", `${y}-${month}-01`);
    query = query.lt("event_date", `${y}-${month}-32`);
  } else if (year) {
    query = query
      .gte("event_date", `${year}-01-01`)
      .lt("event_date", `${Number(year) + 1}-01-01`);
  }
  if (q) {
    query = query.or(
      `title.ilike.%${q}%,location.ilike.%${q}%,organizer.ilike.%${q}%`,
    );
  }
  return query;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function countExact(query: any): Promise<number> {
  const { count, error } = await query;
  if (error || count === null || count === undefined) return 0;
  return count;
}

export function getPaginationRange(page: number, perPage: number) {
  const safePage = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
  const from = (safePage - 1) * perPage;
  return { from, to: from + perPage - 1, page: safePage };
}

/**
 * Daftar agenda protected. Supabase client dibuat di dalam service.
 * month/year kosong = semua data, sort event_date terbaru dulu.
 */
export async function getProtectedAgendasService(
  params: ProtectedAgendaFilters,
  cookieStore: Awaited<ReturnType<typeof cookies>>,
): Promise<ProtectedAgendaResult> {
  const supabase = await createClient(cookieStore);

  const { tab, q, month, year } = params;
  const { from, to, page } = getPaginationRange(Number(params.page), PER_PAGE);
  const filters = { q, month, year };

  const baseItems = () =>
    applyCommonFilters(
      supabase
        .from("park_agendas")
        .select(SELECT_FIELDS)
        .is("deleted_at", null),
      filters,
    );

  const baseCount = () =>
    applyCommonFilters(
      supabase
        .from("park_agendas")
        .select("id", { count: "exact", head: true })
        .is("deleted_at", null),
      filters,
    );

  const [allCount, upcomingCount, completedCount] = await Promise.all([
    countExact(baseCount()),
    countExact(baseCount().eq("status", "UPCOMING")),
    countExact(baseCount().eq("status", "COMPLETED")),
  ]);

  // Pending: UPCOMING yang jamnya sudah lewat (evaluasi waktu di server JS).
  const wibToday = getCurrentWibDateDetails().fullDate;
  const { data: pendingCandidates } = await baseItems()
    .eq("status", "UPCOMING")
    .lte("event_date", wibToday)
    .order("event_date", { ascending: false })
    .limit(200);
  const pendingAll = (
    (pendingCandidates ?? []) as ProtectedAgendaItem[]
  ).filter((a) => isEventTimePassed(a.eventDate, a.endTime));

  const counts: ProtectedAgendaCounts = {
    all: allCount,
    upcoming: upcomingCount,
    completed: completedCount,
    pending: pendingAll.length,
  };

  if (tab === "pending") {
    const total = pendingAll.length;
    return {
      items: pendingAll.slice(from, to + 1),
      total,
      page,
      perPage: PER_PAGE,
      counts,
    };
  }

  let itemsQuery = baseItems();
  if (tab === "upcoming" || tab === "completed") {
    itemsQuery = itemsQuery.eq("status", tab.toUpperCase());
  }
  // Tab followed dinonaktifkan sementara (butuh data attending).
  if (tab === "followed") {
    return { items: [], total: 0, page, perPage: PER_PAGE, counts };
  }

  const [{ data, error }, total] = await Promise.all([
    // Terbaru dulu: event_date descending.
    itemsQuery.order("event_date", { ascending: false }).range(from, to),
    (async () => {
      if (tab === "all") return allCount;
      if (tab === "upcoming") return upcomingCount;
      if (tab === "completed") return completedCount;
      return 0;
    })(),
  ]);
  if (error) throw new Error(`Gagal memuat agenda: ${error.message}`);

  return {
    items: (data ?? []) as ProtectedAgendaItem[],
    total,
    page,
    perPage: PER_PAGE,
    counts,
  };
}
