import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock next/headers and next/cache
vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({}),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));

const mockGetUser = vi.fn();
const mockUpsert = vi.fn();
const mockDelete = vi.fn();
const mockSelect = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn().mockImplementation(() => ({
    auth: {
      getUser: mockGetUser,
    },
    from: vi.fn().mockImplementation((table: string) => {
      if (table === "agenda_attendances") {
        return {
          upsert: mockUpsert.mockReturnValue({
            select: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({
                data: { id: "att-123", agenda_id: "agenda-1", user_id: "user-1" },
                error: null,
              }),
            }),
          }),
          delete: mockDelete.mockReturnValue({
            eq: vi.fn().mockReturnValue({
              eq: vi.fn().mockResolvedValue({ error: null }),
            }),
          }),
          select: mockSelect.mockReturnValue({
            eq: vi.fn().mockImplementation((col: string, val: string) => ({
              eq: vi.fn().mockImplementation((col2: string, val2: string) => ({
                maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
              })),
              order: vi.fn().mockResolvedValue({
                data: [
                  { id: "att-1", user_id: "user-1", created_at: "2026-09-02T10:00:00Z" },
                ],
                error: null,
              }),
            })),
            in: vi.fn().mockResolvedValue({
              data: [{ agenda_id: "agenda-1" }, { agenda_id: "agenda-1" }],
              error: null,
            }),
          }),
        };
      }
      return {};
    }),
  })),
}));

import {
  toggleAttendanceAction,
  getAgendaAttendeesAction,
} from "../../actions/attendingAction.action";
import {
  joinAgendaAttendanceService,
  leaveAgendaAttendanceService,
} from "../../actions/services";

describe("Agenda Attendance Feature Unit Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Bad Path Scenarios", () => {
    it("should reject toggleAttendanceAction if agenda ID is missing or invalid", async () => {
      const result = await toggleAttendanceAction("");
      expect(result.success).toBe(false);
      expect(result.errors).toContain("ID Agenda tidak valid.");
    });

    it("should reject attendance service if user is not authenticated", async () => {
      mockGetUser.mockResolvedValueOnce({
        data: { user: null },
        error: new Error("Not logged in"),
      });

      await expect(
        joinAgendaAttendanceService("agenda-1", {} as any),
      ).rejects.toThrow("Sesi otentikasi tidak ditemukan");
    });

    it("should reject leave attendance service if user is not authenticated", async () => {
      mockGetUser.mockResolvedValueOnce({
        data: { user: null },
        error: new Error("Not logged in"),
      });

      await expect(
        leaveAgendaAttendanceService("agenda-1", {} as any),
      ).rejects.toThrow("Sesi otentikasi tidak ditemukan");
    });

    it("should reject getAgendaAttendeesAction if non-admin user requests", async () => {
      mockGetUser.mockResolvedValueOnce({
        data: {
          user: {
            id: "user-warga",
            app_metadata: { role: "warga" },
          },
        },
        error: null,
      });

      const result = await getAgendaAttendeesAction("agenda-1");
      expect(result.success).toBe(false);
      expect(result.errors?.[0]).toContain("Akses ditolak");
    });
  });

  describe("Good Path Scenarios", () => {
    it("should successfully join agenda when user is not currently attending", async () => {
      // Mock user is logged in
      mockGetUser.mockResolvedValue({
        data: {
          user: {
            id: "user-123",
            email: "warga@cibubur.id",
            app_metadata: { role: "warga" },
          },
        },
        error: null,
      });

      const result = await toggleAttendanceAction("agenda-123");

      expect(result.success).toBe(true);
      expect(result.isAttending).toBe(true);
      expect(result.message).toContain("Berhasil mendaftar hadir");
    });

    it("should successfully get attendees list for admin user", async () => {
      mockGetUser.mockResolvedValue({
        data: {
          user: {
            id: "admin-123",
            email: "admin@cibubur.id",
            app_metadata: { role: "admin" },
          },
        },
        error: null,
      });

      const result = await getAgendaAttendeesAction("agenda-123");

      expect(result.success).toBe(true);
      expect(Array.isArray(result.attendees)).toBe(true);
      expect(result.attendees?.length).toBeGreaterThan(0);
    });
  });
});
