"use client";

import { useQueryStates, parseAsString } from "nuqs";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { SearchIcon } from "lucide-react";

const MONTHS = [
  { value: "01", label: "Januari" },
  { value: "02", label: "Februari" },
  { value: "03", label: "Maret" },
  { value: "04", label: "April" },
  { value: "05", label: "Mei" },
  { value: "06", label: "Juni" },
  { value: "07", label: "Juli" },
  { value: "08", label: "Agustus" },
  { value: "09", label: "September" },
  { value: "10", label: "Oktober" },
  { value: "11", label: "November" },
  { value: "12", label: "Desember" },
];

import type { ProtectedAgendaSearch } from "../../params/protectedAgendaParams";

interface AgendaFilterSearchAndSelectorsProps {
  searchParams: ProtectedAgendaSearch;
}

export default function AgendaFilterSearchAndSelectors({
  searchParams,
}: AgendaFilterSearchAndSelectorsProps) {
  const {
    q: defaultQ,
    month: defaultMonth,
    year: defaultYear,
    page: defaultPage,
  } = searchParams;
  const [filters, setFilters] = useQueryStates(
    {
      q: parseAsString.withDefault(defaultQ),
      month: parseAsString.withDefault(defaultMonth),
      year: parseAsString.withDefault(defaultYear),
      page: parseAsString.withDefault(defaultPage),
    },
    { shallow: false },
  );

  return (
    <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative flex-1">
        <InputGroup className="h-10 max-w-full sm:max-w-1/2">
          <InputGroupInput
            placeholder="Search..."
            defaultValue={filters.q}
            onChange={(e) =>
              setFilters({ q: e.target.value || null, page: null })
            }
          />
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
        </InputGroup>
      </div>

      <div className="flex items-center gap-2">
        <NativeSelect
          value={filters.month ?? ""}
          onChange={(e) =>
            setFilters({ month: e.target.value || null, page: null })
          }
          aria-label="Filter bulan"
        >
          <NativeSelectOption value="">Semua Bulan</NativeSelectOption>
          {MONTHS.map((m) => (
            <NativeSelectOption key={m.value} value={m.value}>
              {m.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>

        <NativeSelect
          value={filters.year ?? ""}
          onChange={(e) =>
            setFilters({ year: e.target.value || null, page: null })
          }
          aria-label="Filter tahun"
        >
          <NativeSelectOption value="">Semua Tahun</NativeSelectOption>
          <NativeSelectOption value="2026">2026</NativeSelectOption>
          <NativeSelectOption value="2025">2025</NativeSelectOption>
        </NativeSelect>
      </div>
    </div>
  );
}
