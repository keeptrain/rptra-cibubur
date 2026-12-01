import * as v from "valibot";
import {
  createSearchParamsCache,
  parseAsString,
  parseAsStringEnum,
} from "nuqs/server";

export const protectedAgendaTabs = [
  "all",
  "upcoming",
  "completed",
  "pending",
  "followed",
] as const;
export type ProtectedAgendaTab = (typeof protectedAgendaTabs)[number];

export const protectedAgendaSearchParams = {
  tab: parseAsStringEnum<ProtectedAgendaTab>([
    ...protectedAgendaTabs,
  ]).withDefault("all"),
  q: parseAsString.withDefault(""),
  month: parseAsString.withDefault(""),
  year: parseAsString.withDefault(""),
  page: parseAsString.withDefault("1"),
} as const;

export const protectedAgendaSearchParamsCache = createSearchParamsCache(
  protectedAgendaSearchParams,
);

export type ProtectedAgendaSearch = {
  tab: ProtectedAgendaTab;
  q: string;
  month: string;
  year: string;
  page: string;
};

export const AgendaQueryParamsSchema = v.object({
  tab: v.optional(v.picklist([...protectedAgendaTabs]), "all"),
  q: v.optional(
    v.pipe(v.string(), v.maxLength(100, "Pencarian maksimal 100 karakter.")),
    "",
  ),
  month: v.pipe(
    v.optional(v.string(), ""),
    v.check(
      (s) => s === "" || /^(0[1-9]|1[0-2])$/.test(s),
      "Bulan harus 01-12.",
    ),
  ),
  year: v.pipe(
    v.optional(v.string(), ""),
    v.check((s) => s === "" || /^\d{4}$/.test(s), "Tahun harus 4 digit."),
  ),
  page: v.pipe(
    v.optional(v.string(), "1"),
    v.check((s) => s === "" || /^\d+$/.test(s), "Halaman harus angka."),
    v.transform((s) => (s === "" || Number(s) < 1 ? "1" : s)),
  ),
});

export type AgendaQueryParamsInput = v.InferInput<
  typeof AgendaQueryParamsSchema
>;
export type AgendaQueryParamsOutput = v.InferOutput<
  typeof AgendaQueryParamsSchema
>;
