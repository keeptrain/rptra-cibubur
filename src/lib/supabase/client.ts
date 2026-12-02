import { createBrowserClient } from "@supabase/ssr";
import { createClient as anonClient } from "@supabase/supabase-js";
import { ENV } from "@/lib/env";

export const createAnonClient = () => anonClient(ENV.supabaseUrl, ENV.supabasePublishableKey);

export type SupabaseAnonClient = ReturnType<typeof createAnonClient>;

export const createClient = () => createBrowserClient(ENV.supabaseUrl, ENV.supabasePublishableKey);
