import { createClient } from "@/lib/supabase/client";

type Supabase = ReturnType<typeof createClient>;

/**
 * Supabase queries for public.park_operating_hours.
 * The client is injectable (defaults to a fresh browser client) for reuse and testing.
 */
export const parkOperatingHours = {
  /** Single regular-schedule row for a day_of_week (0 = Sunday ... 6 = Saturday). */
  async get(dayOfWeek: number, supabase: Supabase = createClient()) {
    const { data } = await supabase
      .from("park_operating_hours")
      .select("*")
      .eq("day_of_week", dayOfWeek)
      .maybeSingle();

    return data;
  },

  /** All 7 regular-schedule rows ordered by day_of_week. */
  async list(supabase: Supabase = createClient()) {
    const { data, error } = await supabase
      .from("park_operating_hours")
      .select("*")
      .order("day_of_week", { ascending: true });

    if (error || !data) {
      return [];
    }

    return data;
  },
};

/**
 * Supabase queries for public.park_operation_logs.
 * The client is injectable (defaults to a fresh browser client) for reuse and testing.
 */
export const parkOperationLogs = {
  /** Latest override log for a date (YYYY-MM-DD), if any. */
  async get(overrideDate: string, supabase: Supabase = createClient()) {
    const { data } = await supabase
      .from("park_operation_logs")
      .select("*")
      .eq("override_date", overrideDate)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    return data;
  },
};
