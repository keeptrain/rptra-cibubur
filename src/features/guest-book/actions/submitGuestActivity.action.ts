"use server";

import { revalidatePath } from "next/cache";
import { createGuestActivityIdeaService } from "./services";

export interface GuestActionResult {
  success: boolean;
  message?: string;
  errors?: string[];
}

export async function submitGuestActivityAction(
  formData: FormData,
): Promise<GuestActionResult> {
  const guestContact = (formData.get("guest_contact") as string) || "";
  const description = (formData.get("description") as string) || "";

  // Validation
  const errors: string[] = [];
  if (!guestContact.trim()) {
    errors.push("Kontak (WhatsApp atau Email) wajib diisi.");
  }
  if (!description.trim()) {
    errors.push("Deskripsi ide kegiatan wajib diisi.");
  } else if (description.trim().length < 5) {
    errors.push("Deskripsi ide kegiatan minimal 5 karakter.");
  }

  if (errors.length > 0) {
    return {
      success: false,
      errors,
    };
  }

  try {
    await createGuestActivityIdeaService({
      guestContact: guestContact.trim(),
      description: description.trim(),
    });

    revalidatePath("/ajukan-kegiatan");

    return {
      success: true,
      message: "Ide kegiatan Anda berhasil dikirim!",
    };
  } catch (err) {
    return {
      success: false,
      errors: [
        err instanceof Error ? err.message : "Terjadi kesalahan pada server.",
      ],
    };
  }
}
