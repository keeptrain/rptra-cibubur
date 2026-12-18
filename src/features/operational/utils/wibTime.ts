// Shared WIB (Asia/Jakarta) formatter for operational features; construct once, reuse everywhere.
export const wibFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  weekday: "short",
  hour12: false,
});

// Maps the formatter's short weekday to DB day_of_week convention: 0 = Sunday.
export const WEEKDAY_INDEX = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 } as const;

export interface WibTimeParts {
  todayStr: string;
  dayOfWeek: number;
  currentTotalMinutes: number;
}

/**
 * Pure helper: WIB date/time parts from an injected Date (no system clock read).
 * dayOfWeek follows DB convention: 0 = Sunday, 1 = Monday, ..., 6 = Saturday.
 */
export function getWibTimeParts(now: Date): WibTimeParts {
  const partMap: Record<string, string> = {};
  for (const part of wibFormatter.formatToParts(now)) {
    partMap[part.type] = part.value;
  }

  return {
    todayStr: `${partMap.year}-${partMap.month}-${partMap.day}`,
    dayOfWeek: WEEKDAY_INDEX[partMap.weekday as keyof typeof WEEKDAY_INDEX],
    currentTotalMinutes: (parseInt(partMap.hour, 10) % 24) * 60 + parseInt(partMap.minute, 10),
  };
}
