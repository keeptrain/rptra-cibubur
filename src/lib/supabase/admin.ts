import "server-only";
import { createClient } from "@supabase/supabase-js";
import { ENV } from "@/lib/env";

export const createAdminClient = () => {
  return createClient(ENV.supabaseUrl, ENV.supabaseServiceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
};
