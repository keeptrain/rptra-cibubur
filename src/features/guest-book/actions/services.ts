import { createAnonClient } from "@/lib/supabase/client";
import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";

export interface GuestActivityIdea {
  id: string;
  guestContact: string;
  description: string;
  createdAt: string;
}

/**
 * Service to insert guest activity idea
 */
export async function createGuestActivityIdeaService(data: {
  guestContact: string;
  description: string;
}) {
  const supabase = createAnonClient();

  const { data: inserted, error } = await supabase
    .from("guest_activity_ideas")
    .insert({
      guest_contact: data.guestContact,
      description: data.description,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Gagal menyimpan ide kegiatan: ${error.message}`);
  }

  return inserted;
}

/**
 * Service to fetch guest activity ideas (public view)
 */
export async function getGuestActivityIdeasService(limit = 20): Promise<GuestActivityIdea[]> {
  const supabase = createAnonClient();

  const { data, error } = await supabase
    .from("guest_activity_ideas")
    .select("id, guest_contact, description, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error || !data) {
    return [];
  }

  return data.map((row) => ({
    id: row.id,
    guestContact: row.guest_contact || "",
    description: row.description || "",
    createdAt: row.created_at,
  }));
}

/**
 * Service to fetch guest activity ideas for admin dashboard
 */
export async function getGuestActivityIdeasAdminService(
  cookieStore: Awaited<ReturnType<typeof cookies>>,
): Promise<GuestActivityIdea[]> {
  const supabase = await createClient(cookieStore);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || user.app_metadata?.role !== "admin") {
    throw new Error("Akses ditolak. Wewenang admin diperlukan.");
  }

  const { data, error } = await supabase
    .from("guest_activity_ideas")
    .select("id, guest_contact, description, created_at")
    .order("created_at", { ascending: false });

  if (error || !data) {
    return [];
  }

  return data.map((row) => ({
    id: row.id,
    guestContact: row.guest_contact || "",
    description: row.description || "",
    createdAt: row.created_at,
  }));
}
