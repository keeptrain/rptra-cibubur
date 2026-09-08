import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import type { ProtectedAgendaTab } from "../../params/protectedAgendaParams";
import AgendaSearchClient from "./AgendaSearchClient";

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

interface AgendaFilterSearchAndSelectorsProps {
  searchParams?: {
    tab?: ProtectedAgendaTab;
    month?: string;
    year?: string;
  };
}

export default function AgendaFilterSearchAndSelectors({
  searchParams,
}: AgendaFilterSearchAndSelectorsProps) {
  return (
    <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative flex-1">
        <AgendaSearchClient />
      </div>

      <div className="flex items-center gap-2">
        <NativeSelect>
          <NativeSelectOption value="">Semua Bulan</NativeSelectOption>
          {MONTHS.map((m) => (
            <NativeSelectOption key={m.value} value={m.value}>
              {m.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>

        <NativeSelect>
          <NativeSelectOption value="">Semua Tahun</NativeSelectOption>
          <NativeSelectOption value="2026">2026</NativeSelectOption>
          <NativeSelectOption value="2025">2025</NativeSelectOption>
        </NativeSelect>
      </div>
    </div>
  );
}
