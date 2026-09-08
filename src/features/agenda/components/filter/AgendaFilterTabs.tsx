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
  count: number;
}> = [
  { key: "all", icon: CalendarIcon, label: "Total Agenda", count: 10 },
  {
    key: "upcoming",
    icon: ClipboardClockIcon,
    label: "Akan datang",
    count: 10,
  },
  { key: "completed", icon: CheckCheckIcon, label: "Selesai", count: 10 },
] as const;

function hrefFor(tab: string, searchParams: ProtectedAgendaSearch) {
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
}

export default function AgendaFilterTabs({
  isAdmin,
  searchParams,
}: AgendaFilterTabsProps) {
  const { tab: currentTab } = searchParams;

  return (
    <>
      {BASE_TABS.map((t) => {
        const isActive = currentTab === t.key;
        return (
          <Button
            key={t.key}
            variant={isActive ? "default" : "secondary"}
            className="h-auto py-4 text-lg"
            asChild
          >
            <Link
              href={hrefFor(t.key, searchParams)}
              prefetch={true}
              scroll={false}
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
                  {t.count}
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
