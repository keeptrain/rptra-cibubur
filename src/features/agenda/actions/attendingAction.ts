"use server";

import { cookies } from "next/headers";
import { revalidatePath, revalidateTag } from "next/cache";
import {
  joinAgendaAttendanceService,
  leaveAgendaAttendanceService,
  checkUserAttendanceStatusService,
  getAgendaAttendeesAdminService,
  AttendeeInfo,
} from "./_services";

export interface AttendanceActionResult {
  success: boolean;
  message?: string;
  isAttending?: boolean;
  errors?: string[];
  attendees?: AttendeeInfo[];
}

/**
 * Server action to toggle attendance (Join or Leave)
 */
export async function toggleAttendanceAction(
  agendaId: string,
): Promise<AttendanceActionResult> {
  if (!agendaId || typeof agendaId !== "string") {
    return {
      success: false,
      errors: ["ID Agenda tidak valid."],
    };
  }

  try {
    const cookieStore = await cookies();
    const isAttending = await checkUserAttendanceStatusService(
      agendaId,
      cookieStore,
    );

    if (isAttending) {
      await leaveAgendaAttendanceService(agendaId, cookieStore);
      revalidateTag("park-agendas", "default");
      revalidatePath("/dashboard");
      revalidatePath("/agenda");
      revalidatePath(`/agenda/${agendaId}`);
      return {
        success: true,
        isAttending: false,
        message: "Berhasil membatalkan kehadiran pada agenda.",
      };
    } else {
      await joinAgendaAttendanceService(agendaId, cookieStore);
      revalidateTag("park-agendas", "default");
      revalidatePath("/dashboard");
      revalidatePath("/agenda");
      revalidatePath(`/agenda/${agendaId}`);
      return {
        success: true,
        isAttending: true,
        message: "Berhasil mendaftar hadir pada agenda kegiatan!",
      };
    }
  } catch (err) {
    return {
      success: false,
      errors: [
        err instanceof Error ? err.message : "Terjadi kesalahan pada server.",
      ],
    };
  }
}

/**
 * Server action for admin to fetch attendees of an agenda
 */
export async function getAgendaAttendeesAction(
  agendaId: string,
): Promise<AttendanceActionResult> {
  if (!agendaId) {
    return {
      success: false,
      errors: ["ID Agenda tidak valid."],
    };
  }

  try {
    const cookieStore = await cookies();
    const attendees = await getAgendaAttendeesAdminService(
      agendaId,
      cookieStore,
    );
    return {
      success: true,
      attendees,
    };
  } catch (err) {
    return {
      success: false,
      errors: [
        err instanceof Error ? err.message : "Gagal memuat data peserta.",
      ],
    };
  }
}
