import AgendaFilterSearchAndSelectors from "./AgendaFilterSearchAndSelectors";
import AgendaFilterTabs from "./AgendaFilterTabs";
import type { ProtectedAgendaTab } from "../../params/protectedAgendaParams";

interface AgendaFilterSectionProps {
  isAdmin?: boolean;
  searchParams: {
    tab?: ProtectedAgendaTab;
    month?: string;
    year?: string;
  };
}

export default function AgendaFilterSection({
  isAdmin = false,
  searchParams,
}: AgendaFilterSectionProps) {
  return (
    <>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <AgendaFilterTabs isAdmin={isAdmin} searchParams={searchParams} />
      </div>
      <div className="mt-6">
        <AgendaFilterSearchAndSelectors searchParams={searchParams} />
      </div>
    </>
  );
}
