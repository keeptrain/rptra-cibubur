import { Button } from "@/components/ui/button";
import {
  CalendarIcon,
  CheckCheckIcon,
  ClipboardClockIcon,
  LucideIcon,
} from "lucide-react";
import Link from "next/link";
import type { ProtectedAgendaSearch } from "../../params/protectedAgendaParams";
import { cn } from "@/lib/utils";

const BASE_TABS: Array<{
  key: "all" | "upcoming" | "completed";
  icon: LucideIcon;
  label: string;
}> = [
  { key: "all", icon: CalendarIcon, label: "Total Agenda" },
  { key: "upcoming", icon: ClipboardClockIcon, label: "Akan datang" },
  { key: "completed", icon: CheckCheckIcon, label: "Selesai" },
] as const;

export interface AgendaTabCounts {
  all: number;
  upcoming: number;
  completed: number;
  pending: number;
}

export function buildProtectedAgendaHref(
  tab: string,
  searchParams: Pick<ProtectedAgendaSearch, "q" | "month" | "year">,
) {
  const params = new URLSearchParams();
  params.set("tab", tab);
  if (searchParams.q) params.set("q", searchParams.q);
  if (searchParams.month) params.set("month", searchParams.month);
  if (searchParams.year) params.set("year", searchParams.year);
  return `/protected-agenda?${params.toString()}`;
}

interface AgendaFilterTabsProps {
  isAdmin: boolean;
  searchParams: ProtectedAgendaSearch;
  counts: AgendaTabCounts;
}

export default function AgendaFilterTabs({
  isAdmin,
  searchParams,
  counts,
}: AgendaFilterTabsProps) {
  const { tab: currentTab } = searchParams;
  const tabs = [
    ...BASE_TABS,
    // Tab "Diikuti" dinonaktifkan sementara (butuh data attending).
    ...(isAdmin
      ? [
          {
            key: "pending" as const,
            icon: ClipboardClockIcon,
            label: "Menunggu persetujuan",
          },
        ]
      : []),
  ];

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
              href={buildProtectedAgendaHref(t.key, searchParams)}
              prefetch={true}
              scroll={false}
              aria-current={isActive ? "page" : undefined}
            >
              <t.icon
                className={cn(
                  "mr-4 size-6",
                  !isActive && "text-muted-foreground",
                )}
              />
              <div className="flex flex-col items-start">
                <span
                  className={cn(
                    "font-base text-xl",
                    !isActive && "text-muted-foreground",
                  )}
                >
                  {counts[t.key] ?? 0}
                </span>
                <span
                  className={cn(
                    "text-sm",
                    !isActive && "text-muted-foreground",
                  )}
                >
                  {t.label}
                </span>
              </div>
            </Link>
          </Button>
        );
      })}
    </>
  );
}
