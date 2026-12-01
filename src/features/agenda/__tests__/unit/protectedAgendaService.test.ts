import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({}),
}));

import { getAgendas } from "../../actions/getAgendas";
import { getPaginationRange } from "../../services/getAgendaServices";

const calls: { method: string; args: unknown[] }[] = [];
let responseQueue: unknown[] = [];

function makeBuilder(): Record<string, unknown> {
  const builder: Record<string, unknown> = {};
  const methods = [
    "select",
    "is",
    "eq",
    "gte",
    "lt",
    "lte",
    "or",
    "order",
    "range",
    "limit",
    "in",
  ];
  methods.forEach((m) => {
    builder[m] = vi.fn((...args: unknown[]) => {
      calls.push({ method: m, args });
      return builder;
    });
  });
  builder.then = (resolve: (v: unknown) => unknown) =>
    Promise.resolve(
      responseQueue.shift() ?? { data: [], error: null, count: 0 },
    ).then(resolve);
  return builder;
}

const mockFrom = vi.fn(() => makeBuilder());

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn().mockResolvedValue({
    from: vi.fn(() => makeBuilder()),
  }),
}));

function pastCandidate() {
  return {
    id: "past-1",
    title: "Lampau",
    eventDate: "2020-01-01",
    startTime: "08:00",
    endTime: "09:00",
    location: "Aula",
    organizer: "Pengelola",
    description: "",
    status: "UPCOMING",
  };
}

describe("getPaginationRange", () => {
  it("should clamp invalid page to 1 and compute range", () => {
    expect(getPaginationRange(0, 10)).toEqual({ from: 0, to: 9, page: 1 });
    expect(getPaginationRange(3, 10)).toEqual({ from: 20, to: 29, page: 3 });
  });
});

describe("getAgendas", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    calls.length = 0;
    responseQueue = [];
  });

  it("should fall back to defaults on invalid params without crashing", async () => {
    responseQueue = [
      { count: 0, error: null },
      { count: 0, error: null },
      { count: 0, error: null },
      { data: [], error: null },
      { data: [], error: null },
    ];
    const result = await getAgendas(
      // @ts-expect-error invalid tab on purpose
      { tab: "bogus", q: "", month: "13", year: "20", page: "0" },
    );
    expect(result.items).toEqual([]);
    expect(result.page).toBe(1);
  });

  it("should throw clear error when database fails", async () => {
    responseQueue = [
      { count: 0, error: null },
      { count: 0, error: null },
      { count: 0, error: null },
      { data: [], error: null },
      { data: null, error: { message: "DB down" } },
    ];
    await expect(
      getAgendas({ tab: "all", q: "", month: "", year: "", page: "1" }),
    ).rejects.toThrow("Gagal memuat agenda: DB down");
  });

  it("should filter upcoming with status and paginate 10 per page", async () => {
    const item = { ...pastCandidate(), id: "up-1", eventDate: "2026-09-10" };
    responseQueue = [
      { count: 5, error: null },
      { count: 3, error: null },
      { count: 2, error: null },
      { data: [], error: null },
      { data: [item], error: null },
    ];
    const result = await getAgendas(
      { tab: "upcoming", q: "", month: "", year: "", page: "1" },
    );
    expect(result.items).toHaveLength(1);
    expect(result.total).toBe(3);
    expect(result.counts).toMatchObject({ all: 5, upcoming: 3, completed: 2 });
    expect(calls).toContainEqual({
      method: "eq",
      args: ["status", "UPCOMING"],
    });
    expect(calls).toContainEqual({
      method: "range",
      args: [0, 10 - 1],
    });
  });

  it("should return only time-passed items for pending tab", async () => {
    const future = { ...pastCandidate(), id: "fut-1", eventDate: "2999-01-01" };
    responseQueue = [
      { count: 2, error: null },
      { count: 2, error: null },
      { count: 0, error: null },
      { data: [pastCandidate(), future], error: null },
    ];
    const result = await getAgendas(
      { tab: "pending", q: "", month: "", year: "", page: "1" },
    );
    expect(result.items.map((i) => i.id)).toEqual(["past-1"]);
    expect(result.total).toBe(1);
    expect(result.counts.pending).toBe(1);
  });

  it("should return empty list for disabled followed tab", async () => {
    responseQueue = [
      { count: 1, error: null },
      { count: 1, error: null },
      { count: 0, error: null },
      { data: [], error: null },
    ];
    const result = await getAgendas(
      { tab: "followed", q: "", month: "", year: "", page: "1" },
    );
    expect(result.items).toEqual([]);
    expect(result.total).toBe(0);
  });
});
