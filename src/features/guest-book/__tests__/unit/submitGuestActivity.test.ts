import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock next/cache
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));

const mockInsert = vi.fn();

vi.mock("@/lib/supabase/client", () => ({
  createAnonClient: vi.fn().mockImplementation(() => ({
    from: vi.fn().mockImplementation((table: string) => {
      if (table === "guest_activity_ideas") {
        return {
          insert: mockInsert.mockReturnValue({
            select: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({
                data: {
                  id: "guest-1",
                  guest_contact: "0812345678",
                  description: "Senam pagi bersama warga",
                  created_at: "2026-09-02T10:00:00Z",
                },
                error: null,
              }),
            }),
          }),
        };
      }
      return {};
    }),
  })),
}));

import { submitGuestActivityAction } from "../../actions/submitGuestActivity.action";

describe("Guest Activity Suggestion Feature Unit Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Bad Path Scenarios", () => {
    it("should reject submission if contact is empty", async () => {
      const formData = new FormData();
      formData.set("guest_contact", "");
      formData.set("description", "Senam pagi rutin setiap akhir pekan");

      const result = await submitGuestActivityAction(formData);

      expect(result.success).toBe(false);
      expect(result.errors).toContain("Kontak (WhatsApp atau Email) wajib diisi.");
    });

    it("should reject submission if description is too short", async () => {
      const formData = new FormData();
      formData.set("guest_contact", "0812345678");
      formData.set("description", "Yuk");

      const result = await submitGuestActivityAction(formData);

      expect(result.success).toBe(false);
      expect(result.errors).toContain("Deskripsi ide kegiatan minimal 5 karakter.");
    });
  });

  describe("Good Path Scenarios", () => {
    it("should successfully submit guest activity suggestion with valid inputs", async () => {
      const formData = new FormData();
      formData.set("guest_contact", "081234567890");
      formData.set(
        "description",
        "Workshop pembuatan pupuk kompos dari dedaunan kering RPTRA",
      );

      const result = await submitGuestActivityAction(formData);

      expect(result.success).toBe(true);
      expect(result.message).toContain("berhasil dikirim");
    });
  });
});
