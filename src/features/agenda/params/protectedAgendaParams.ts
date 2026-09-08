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
} as const;

export const protectedAgendaSearchParamsCache = createSearchParamsCache(
  protectedAgendaSearchParams,
);

export type ProtectedAgendaSearch = {
  tab: ProtectedAgendaTab;
  q: string;
  month: string;
  year: string;
};

export const AgendaQueryParamsSchema = v.object({
  tab: v.optional(v.picklist([...protectedAgendaTabs]), "all"),
  q: v.optional(
    v.pipe(v.string(), v.maxLength(100, "Pencarian maksimal 100 karakter.")),
    "",
  ),
  month: v.optional(
    v.union([
      v.literal(""),
      v.pipe(v.string(), v.digits("Format bulan harus angka.")),
    ]),
    "",
  ),
  year: v.optional(
    v.union([
      v.literal(""),
      v.pipe(v.string(), v.digits("Format tahun harus angka.")),
    ]),
    "",
  ),
});

export type AgendaQueryParamsInput = v.InferInput<
  typeof AgendaQueryParamsSchema
>;
export type AgendaQueryParamsOutput = v.InferOutput<
  typeof AgendaQueryParamsSchema
>;
