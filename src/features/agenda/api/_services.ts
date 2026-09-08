"use server";

import * as v from "valibot";
import { createClient } from "@/lib/supabase/server";
import { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import {
  AgendaQueryParamsSchema,
  ProtectedAgendaSearch,
} from "../params/protectedAgendaParams";

export default async function getAgendas(
  searchParams?: ProtectedAgendaSearch,
  cookieStore?: Awaited<ReturnType<typeof cookies>> | null,
  supabaseClient?: SupabaseClient,
) {
  const validation = v.safeParse(AgendaQueryParamsSchema, searchParams ?? {});
  if (!validation.success) {
    throw new Error(
      validation.issues[0]?.message || "Parameter query agenda tidak valid.",
    );
  }

  const { tab, q, month, year } = validation.output;

  if (!cookieStore)
    throw new Error("Cookie store required for agenda fetching");
  const supabase = supabaseClient ?? (await createClient(cookieStore));

  let query = supabase
    .from("park_agendas")
    .select(
      "id, title, eventDate:event_date, startTime:start_time, endTime:end_time, location, organizer, description, status",
    )
    .is("deleted_at", null);

  if (tab === "upcoming" || tab === "completed") {
    query = query.eq("status", tab.toUpperCase());
  }
  if (tab === "pending") {
    query = query.eq("status", "UPCOMING");
  }
  if (month) {
    query = query.gte(
      "event_date",
      `${year || new Date().getFullYear()}-${month}-01`,
    );
    query = query.lt(
      "event_date",
      `${year || new Date().getFullYear()}-${month}-32`,
    );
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

  const { data, error } = await query.order("event_date", {
    ascending: tab !== "completed",
  });
  if (error) throw new Error(`Gagal memuat agenda: ${error.message}`);
  return data ?? [];
}
