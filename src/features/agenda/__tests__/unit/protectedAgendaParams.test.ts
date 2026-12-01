import { describe, it, expect } from "vitest";
import * as v from "valibot";
import {
  AgendaQueryParamsSchema,
  protectedAgendaSearchParamsCache,
} from "../../params/protectedAgendaParams";

describe("protectedAgendaSearchParamsCache", () => {
  it("should return defaults when no query params", async () => {
    const parsed = await protectedAgendaSearchParamsCache.parse({});
    expect(parsed).toEqual({ tab: "all", q: "", month: "", year: "", page: "1" });
  });

  it("should fall back to default tab for invalid enum", async () => {
    const parsed = await protectedAgendaSearchParamsCache.parse({
      tab: "bogus",
    });
    expect(parsed.tab).toBe("all");
  });
});

describe("AgendaQueryParamsSchema", () => {
  it("should reject q longer than 100 chars", () => {
    const result = v.safeParse(AgendaQueryParamsSchema, { q: "x".repeat(101) });
    expect(result.success).toBe(false);
  });

  it("should reject invalid month and year", () => {
    expect(v.safeParse(AgendaQueryParamsSchema, { month: "13" }).success).toBe(false);
    expect(v.safeParse(AgendaQueryParamsSchema, { month: "1" }).success).toBe(false);
    expect(v.safeParse(AgendaQueryParamsSchema, { year: "20" }).success).toBe(false);
    expect(v.safeParse(AgendaQueryParamsSchema, { year: "abcd" }).success).toBe(false);
  });

  it("should accept valid params and normalize page below 1", () => {
    const result = v.safeParse(AgendaQueryParamsSchema, {
      tab: "upcoming",
      q: "senam",
      month: "09",
      year: "2026",
      page: "0",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.output).toMatchObject({
        tab: "upcoming",
        q: "senam",
        month: "09",
        year: "2026",
        page: "1",
      });
    }
  });
});
