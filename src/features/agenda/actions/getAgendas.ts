"use server";

import * as v from "valibot";
import { cookies } from "next/headers";
import {
  AgendaQueryParamsSchema,
  ProtectedAgendaSearch,
} from "../params/protectedAgendaParams";
import {
  getProtectedAgendasService,
  ProtectedAgendaResult,
} from "../services/getAgendaServices";

/**
 * Server action daftar agenda protected.
 * Hanya terima searchParams — cookies dibaca di dalam lalu diteruskan ke service.
 */
export async function getAgendas(
  searchParams?: ProtectedAgendaSearch,
): Promise<ProtectedAgendaResult> {
  const validation = v.safeParse(AgendaQueryParamsSchema, searchParams ?? {});
  const params = validation.success
    ? validation.output
    : { tab: "all", q: "", month: "", year: "", page: "1" };

  const cookieStore = await cookies();

  return getProtectedAgendasService(
    {
      tab: params.tab,
      q: params.q,
      month: params.month,
      year: params.year,
      page: params.page,
    },
    cookieStore,
  );
}
