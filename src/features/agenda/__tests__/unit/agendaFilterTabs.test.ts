import { describe, it, expect } from "vitest";
import { buildProtectedAgendaHref } from "../../components/filter/AgendaFilterTabs";

describe("buildProtectedAgendaHref", () => {
  it("should preserve q/month/year and reset page when switching tabs", () => {
    const href = buildProtectedAgendaHref("upcoming", {
      q: "senam",
      month: "09",
      year: "2026",
    });
    expect(href).toContain("tab=upcoming");
    expect(href).toContain("q=senam");
    expect(href).toContain("month=09");
    expect(href).toContain("year=2026");
    expect(href).not.toContain("page=");
  });

  it("should omit empty filters", () => {
    const href = buildProtectedAgendaHref("all", { q: "", month: "", year: "" });
    expect(href).toBe("/protected-agenda?tab=all");
  });
});
