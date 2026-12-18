import { describe, it, expect } from "vitest";
import { getWibTimeParts } from "../../utils/wibTime";

describe("getWibTimeParts", () => {
  /* HAPPY PATH */
  describe("Happy Path", () => {
    it("should convert a Monday morning UTC instant to WIB parts", () => {
      // 2026-01-05T09:30:00+07:00 == 2026-01-05T02:30:00Z
      const res = getWibTimeParts(new Date("2026-01-05T02:30:00Z"));
      expect(res.todayStr).toBe("2026-01-05");
      expect(res.dayOfWeek).toBe(1);
      expect(res.currentTotalMinutes).toBe(570);
    });

    it("should map Sunday to dayOfWeek 0", () => {
      // 2026-01-04T10:00:00+07:00 == 2026-01-04T03:00:00Z
      const res = getWibTimeParts(new Date("2026-01-04T03:00:00Z"));
      expect(res.todayStr).toBe("2026-01-04");
      expect(res.dayOfWeek).toBe(0);
      expect(res.currentTotalMinutes).toBe(600);
    });

    it("should map Saturday to dayOfWeek 6", () => {
      // 2026-01-03T10:00:00+07:00 == 2026-01-03T03:00:00Z
      const res = getWibTimeParts(new Date("2026-01-03T03:00:00Z"));
      expect(res.todayStr).toBe("2026-01-03");
      expect(res.dayOfWeek).toBe(6);
      expect(res.currentTotalMinutes).toBe(600);
    });

    it("should handle the last minute of the WIB day (23:59)", () => {
      // 2026-01-05T23:59:00+07:00 == 2026-01-05T16:59:00Z
      const res = getWibTimeParts(new Date("2026-01-05T16:59:00Z"));
      expect(res.todayStr).toBe("2026-01-05");
      expect(res.dayOfWeek).toBe(1);
      expect(res.currentTotalMinutes).toBe(1439);
    });
  });

  /* ERROR & EDGE CASES */
  describe("Error & Edge Cases", () => {
    it("should handle WIB midnight exactly (hour 24 quirk -> 0 minutes)", () => {
      // 2026-01-05T00:00:00+07:00 == 2026-01-04T17:00:00Z, a Monday in WIB
      const res = getWibTimeParts(new Date("2026-01-04T17:00:00Z"));
      expect(res.todayStr).toBe("2026-01-05");
      expect(res.dayOfWeek).toBe(1);
      expect(res.currentTotalMinutes).toBe(0);
    });

    it("should roll over to the next year in WIB ahead of UTC", () => {
      // 2026-01-01T00:30:00+07:00 == 2025-12-31T17:30:00Z, a Thursday in WIB
      const res = getWibTimeParts(new Date("2025-12-31T17:30:00Z"));
      expect(res.todayStr).toBe("2026-01-01");
      expect(res.dayOfWeek).toBe(4);
      expect(res.currentTotalMinutes).toBe(30);
    });

    it("should throw a RangeError for an invalid Date", () => {
      expect(() => getWibTimeParts(new Date("not-a-date"))).toThrow(RangeError);
    });
  });
});
