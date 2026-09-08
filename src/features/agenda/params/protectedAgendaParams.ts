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
};

export const protectedAgendaSearchParamsCache = createSearchParamsCache(
  protectedAgendaSearchParams,
);
