import AgendaFilterSearchAndSelectors from "./AgendaFilterSearchAndSelectors";
import AgendaFilterTabs, { AgendaTabCounts } from "./AgendaFilterTabs";
import type { ProtectedAgendaSearch } from "../../params/protectedAgendaParams";

interface AgendaFilterSectionProps {
  isAdmin?: boolean;
  searchParams: ProtectedAgendaSearch;
  counts: AgendaTabCounts;
}

export default function AgendaFilterSection({
  isAdmin = false,
  searchParams,
  counts,
}: AgendaFilterSectionProps) {
  return (
    <>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <AgendaFilterTabs
          isAdmin={isAdmin}
          searchParams={searchParams}
          counts={counts}
        />
      </div>
      <div className="mt-6">
        <AgendaFilterSearchAndSelectors searchParams={searchParams} />
      </div>
    </>
  );
}
