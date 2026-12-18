import { describe, it, expect, vi, beforeEach } from "vitest";
import { getOperationalStatus } from "../api/getOperationalStatus";
import { computeParkStatus } from "@/features/landing/api/getLiveStatus";

// Mock @/lib/supabase/client, capturing the eq() arguments for wiring assertions
const mockMaybeSingleSchedule = vi.fn();
const mockMaybeSingleLog = vi.fn();
const mockScheduleEq = vi.fn(() => ({
  maybeSingle: () => mockMaybeSingleSchedule(),
}));
const mockLogEq = vi.fn(() => ({
  order: () => ({
    limit: () => ({
      maybeSingle: () => mockMaybeSingleLog(),
    }),
  }),
}));

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    from: (table: string) => {
      if (table === "park_operating_hours") {
        return { select: () => ({ eq: mockScheduleEq }) };
      }
      if (table === "park_operation_logs") {
        return { select: () => ({ eq: mockLogEq }) };
      }
      return {};
    },
  }),
}));

// Fixed instant: Monday 2026-01-05 09:30 WIB == 2026-01-05T02:30:00Z
const MONDAY_0930_WIB = new Date("2026-01-05T02:30:00Z");

describe("getOperationalStatus (integration)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset queued mockResolvedValueOnce values so they cannot leak across tests
    mockMaybeSingleSchedule.mockReset();
    mockMaybeSingleLog.mockReset();
  });

  /* BAD PATH TEST CASES */
  describe("Bad Path", () => {
    it("should return default closed status when database queries fail or return null", async () => {
      mockMaybeSingleSchedule.mockResolvedValueOnce({
        data: null,
        error: new Error("DB Error"),
      });
      mockMaybeSingleLog.mockResolvedValueOnce({
        data: null,
        error: new Error("DB Error"),
      });

      const res = await getOperationalStatus(MONDAY_0930_WIB);

      expect(res.isOpen).toBe(false);
      expect(res.isEmergencyClosed).toBe(false);
      expect(res.statusLabel).toBe("Ditutup (Sesuai Jam Reguler)");
      expect(res.operatingHours).toBe("06:00 - 18:00 WIB");
    });

    it("should return default closed status when the supabase client throws", async () => {
      // The schedule query rejects, so Promise.all rejects and the default closed status is returned.
      mockMaybeSingleSchedule.mockRejectedValueOnce(new Error("Network timeout"));

      const res = await getOperationalStatus(MONDAY_0930_WIB);

      expect(res.isOpen).toBe(false);
      expect(res.statusLabel).toBe("Ditutup (Sesuai Jam Reguler)");
    });

    it("should query with the WIB day_of_week and override_date derived from the injected instant", async () => {
      mockMaybeSingleSchedule.mockResolvedValueOnce({ data: null });
      mockMaybeSingleLog.mockResolvedValueOnce({ data: null });

      await getOperationalStatus(MONDAY_0930_WIB);

      expect(mockScheduleEq).toHaveBeenCalledWith("day_of_week", 1);
      expect(mockLogEq).toHaveBeenCalledWith("override_date", "2026-01-05");
    });
  });

  /* GOOD PATH TEST CASES */
  describe("Good Path", () => {
    it("should return open status when the injected time is within regular schedule bounds", async () => {
      mockMaybeSingleSchedule.mockResolvedValueOnce({
        data: {
          is_open: true,
          open_time: "06:00:00",
          close_time: "18:00:00",
        },
      });
      mockMaybeSingleLog.mockResolvedValueOnce({ data: null });

      const res = await getOperationalStatus(MONDAY_0930_WIB);

      expect(res.isOpen).toBe(true);
      expect(res.statusLabel).toBe("Beroperasi");
      expect(res.operatingHours).toBe("06:00 - 18:00 WIB");
    });

    it("should return emergency closed status when todayLog status is CLOSED", async () => {
      mockMaybeSingleSchedule.mockResolvedValueOnce({
        data: {
          is_open: true,
          open_time: "06:00:00",
          close_time: "18:00:00",
        },
      });
      mockMaybeSingleLog.mockResolvedValueOnce({
        data: {
          status: "CLOSED",
          reason_notice: "Emergency maintenance in progress",
        },
      });

      const res = await getOperationalStatus(MONDAY_0930_WIB);

      expect(res.isOpen).toBe(false);
      expect(res.isEmergencyClosed).toBe(true);
      expect(res.statusLabel).toBe("Ditutup Sementara (Penutupan Darurat)");
      expect(res.closeNotice[0]).toBe("Emergency maintenance in progress");
    });

    it("should return custom-hours closed status when a MODIFIED log excludes the injected time", async () => {
      mockMaybeSingleSchedule.mockResolvedValueOnce({
        data: {
          is_open: true,
          open_time: "06:00:00",
          close_time: "18:00:00",
        },
      });
      mockMaybeSingleLog.mockResolvedValueOnce({
        data: {
          status: "MODIFIED",
          custom_open_time: "10:00:00",
          custom_close_time: "12:00:00",
          reason_notice: "Special morning event",
        },
      });

      // 09:30 WIB is before the custom 10:00 opening
      const res = await getOperationalStatus(MONDAY_0930_WIB);

      expect(res.isOpen).toBe(false);
      expect(res.statusLabel).toBe("Ditutup (Di Luar Jam Khusus)");
      expect(res.operatingHours).toBe("10:00 - 12:00 WIB (Jadwal Khusus)");
    });
  });

  /* PARITY WITH THE EXISTING LANDING IMPLEMENTATION */
  describe("Parity with legacy computeParkStatus", () => {
    it("should produce identical output to the legacy compute for the same inputs", async () => {
      const schedule = {
        is_open: true,
        open_time: "06:00:00",
        close_time: "18:00:00",
      };
      const todayLog = {
        status: "MODIFIED",
        custom_open_time: "08:00:00",
        custom_close_time: "12:00:00",
        reason_notice: "Special morning event",
      };

      mockMaybeSingleSchedule.mockResolvedValueOnce({ data: schedule });
      mockMaybeSingleLog.mockResolvedValueOnce({ data: todayLog });

      const operational = await getOperationalStatus(MONDAY_0930_WIB);
      // 09:30 WIB == 570 total minutes
      const legacy = computeParkStatus(570, schedule, todayLog);

      expect(operational).toEqual(legacy);
    });
  });
});
