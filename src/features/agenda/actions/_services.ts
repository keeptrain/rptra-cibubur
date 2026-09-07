import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";

export interface AttendeeInfo {
  id: string;
  userId: string;
  email: string | null;
  createdAt: string;
}

/**
 * Service to register attendance for a logged-in user on a specific agenda.
 */
export async function joinAgendaAttendanceService(
  agendaId: string,
  cookieStore: Awaited<ReturnType<typeof cookies>>,
) {
  const supabase = await createClient(cookieStore);

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new Error("Sesi otentikasi tidak ditemukan. Silakan login kembali.");
  }

  const { data, error } = await supabase
    .from("agenda_attendances")
    .insert({
      agenda_id: agendaId,
      user_id: user.id,
    })
    .select()
    .single();

  if (error) {
    // If already inserted (duplicate key / unique constraint), ignore or return
    if (error.code === "23505") {
      return { agenda_id: agendaId, user_id: user.id };
    }
    throw new Error(`Gagal mencatat kehadiran: ${error.message}`);
  }

  return data;
}

/**
 * Service to leave/cancel attendance for a logged-in user.
 */
export async function leaveAgendaAttendanceService(
  agendaId: string,
  cookieStore: Awaited<ReturnType<typeof cookies>>,
) {
  const supabase = await createClient(cookieStore);

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new Error("Sesi otentikasi tidak ditemukan. Silakan login kembali.");
  }

  const { error } = await supabase
    .from("agenda_attendances")
    .delete()
    .eq("agenda_id", agendaId)
    .eq("user_id", user.id);

  if (error) {
    throw new Error(`Gagal membatalkan kehadiran: ${error.message}`);
  }

  return true;
}

/**
 * Service to check if the current user is attending a specific agenda.
 */
export async function checkUserAttendanceStatusService(
  agendaId: string,
  cookieStore: Awaited<ReturnType<typeof cookies>>,
) {
  const supabase = await createClient(cookieStore);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return false;

  const { data, error } = await supabase
    .from("agenda_attendances")
    .select("id")
    .eq("agenda_id", agendaId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) return false;
  return Boolean(data);
}

/**
 * Service to get the list of agenda IDs that current user is attending.
 */
export async function getUserAttendingAgendaIdsService(
  cookieStore: Awaited<ReturnType<typeof cookies>>,
): Promise<string[]> {
  const supabase = await createClient(cookieStore);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data, error } = await supabase
    .from("agenda_attendances")
    .select("agenda_id")
    .eq("user_id", user.id);

  if (error || !data) return [];
  return data.map((item) => item.agenda_id);
}

/**
 * Service to get attendance count per agenda for multiple agendas.
 */
export async function getAgendaAttendanceCountsService(
  agendaIds: string[],
  cookieStore: Awaited<ReturnType<typeof cookies>>,
): Promise<Record<string, number>> {
  if (agendaIds.length === 0) return {};

  const supabase = await createClient(cookieStore);
  const { data, error } = await supabase
    .from("agenda_attendances")
    .select("agenda_id")
    .in("agenda_id", agendaIds);

  if (error || !data) return {};

  const counts: Record<string, number> = {};
  agendaIds.forEach((id) => {
    counts[id] = 0;
  });

  data.forEach((row) => {
    if (row.agenda_id) {
      counts[row.agenda_id] = (counts[row.agenda_id] || 0) + 1;
    }
  });

  return counts;
}

/**
 * Service for Admin to fetch attendees for a specific agenda.
 */
export async function getAgendaAttendeesAdminService(
  agendaId: string,
  cookieStore: Awaited<ReturnType<typeof cookies>>,
): Promise<AttendeeInfo[]> {
  const supabase = await createClient(cookieStore);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || user.app_metadata?.role !== "admin") {
    throw new Error("Akses ditolak. Wewenang admin diperlukan.");
  }

  // Fetch attendances along with user information
  const { data, error } = await supabase
    .from("agenda_attendances")
    .select("id, user_id, created_at")
    .eq("agenda_id", agendaId)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`Gagal mengambil data peserta: ${error.message}`);
  }

  return (data || []).map((row) => ({
    id: row.id,
    userId: row.user_id,
    email: row.user_id, // fallback
    createdAt: row.created_at,
  }));
}
