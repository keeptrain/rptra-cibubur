import { Button } from "@/components/ui/button";
import { CalendarIcon } from "lucide-react";
import Link from "next/link";
import type { ProtectedAgendaTab } from "../../params/protectedAgendaParams";

const BASE_TABS: Array<{
  key: "all" | "upcoming" | "completed";
  label: string;
  count: number;
}> = [
  { key: "all", label: "Total Agenda", count: 10 },
  { key: "upcoming", label: "Akan datang", count: 10 },
  { key: "completed", label: "Selesai", count: 10 },
] as const;

interface AgendaFilterTabsProps {
  isAdmin: boolean;
  searchParams: {
    tab?: ProtectedAgendaTab;
    month?: string;
    year?: string;
  };
}

export default function AgendaFilterTabs({
  isAdmin,
  searchParams,
}: AgendaFilterTabsProps) {
  const { tab, month, year } = searchParams;
  const currentTab = tab || "all";

  const tabs = [
    ...BASE_TABS,
    ...(isAdmin
      ? [{ key: "pending" as const, label: "Menunggu persetujuan", count: 10 }]
      : [{ key: "followed" as const, label: "Diikuti", count: 10 }]),
  ];

  const hrefFor = (tab: string) => {
    const params = new URLSearchParams();
    params.set("tab", tab);
    if (month) params.set("month", month);
    if (year) params.set("year", year);
    return `/protected-agenda?${params.toString()}`;
  };

  return (
    <>
      {tabs.map((t) => {
        const isActive = currentTab === t.key;
        return (
          <Button
            key={t.key}
            variant={isActive ? "default" : "secondary"}
            className="h-auto py-4 text-lg"
            asChild
          >
            <Link
              href={hrefFor(t.key)}
              aria-current={isActive ? "page" : undefined}
            >
              <CalendarIcon className="mr-4 size-6" />
              <div className="flex flex-col items-start">
                <span className="font-base text-xl">{t.count}</span>
                <span className="text-sm">{t.label}</span>
              </div>
            </Link>
          </Button>
        );
      })}
    </>
  );
}
