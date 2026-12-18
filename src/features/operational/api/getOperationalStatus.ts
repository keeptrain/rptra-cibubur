import { getWibTimeParts } from "../utils/wibTime";
import { parkOperatingHours, parkOperationLogs } from "./service";

export interface OperatingScheduleData {
  is_open?: boolean;
  open_time?: string | null;
  close_time?: string | null;
}

export interface OperationLogData {
  status?: string | null;
  custom_open_time?: string | null;
  custom_close_time?: string | null;
  reason_notice?: string | null;
}

/**
 * Pure helper function to parse HH:mm or HH:mm:ss to total minutes since midnight
 */
export function parseTimeToMinutes(timeStr: string): number {
  if (!timeStr) return 0;
  const clean = timeStr.slice(0, 5);
  const [h, m] = clean.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

const DEFAULT_OPERATING_HOURS_TEXT = "06:00 - 18:00 WIB";
const MIN_NOTICE_ITEMS = 8;
const NOTICE_TARGET_LENGTH = 180;

function formatTimeHHMM(timeStr: string): string {
  return timeStr.slice(0, 5);
}

function isWithinMinutes(currentTotalMinutes: number, openTime: string, closeTime: string): boolean {
  return (
    currentTotalMinutes >= parseTimeToMinutes(openTime) &&
    currentTotalMinutes < parseTimeToMinutes(closeTime)
  );
}

interface StatusResultInput {
  isOpen: boolean;
  statusLabel: string;
  operatingHours: string;
  notice: string | null;
  isEmergencyClosed?: boolean;
}

function buildStatusResult({
  isOpen,
  statusLabel,
  operatingHours,
  notice,
  isEmergencyClosed = false,
}: StatusResultInput) {
  const closeNotice = notice
    ? Array.from(
        { length: Math.max(MIN_NOTICE_ITEMS, Math.ceil(NOTICE_TARGET_LENGTH / notice.length)) },
        () => notice,
      )
    : [];

  return {
    isOpen,
    statusLabel,
    isEmergencyClosed,
    operatingHours,
    closeNotice,
  };
}

/**
 * Pure function to compute park operating status given current WIB total minutes, schedule, and override log.
 * Precedence: emergency closure (CLOSED) > custom hours (MODIFIED) > regular schedule.
 */
export function computeOperationalStatus(
  currentTotalMinutes: number,
  schedule: OperatingScheduleData | null,
  todayLog: OperationLogData | null,
) {
  // Regular schedule baseline (unchanged behavior, incl. the default text fallback).
  let regularHoursText = DEFAULT_OPERATING_HOURS_TEXT;
  let isRegularOpenNow = false;

  if (schedule && !schedule.is_open) {
    regularHoursText = "Libur (Jadwal Reguler)";
  } else if (schedule?.open_time && schedule?.close_time) {
    regularHoursText = `${formatTimeHHMM(schedule.open_time)} - ${formatTimeHHMM(schedule.close_time)} WIB`;
    isRegularOpenNow = isWithinMinutes(currentTotalMinutes, schedule.open_time, schedule.close_time);
  }

  const regularLabel = isRegularOpenNow ? "Beroperasi" : "Ditutup (Sesuai Jam Reguler)";

  // Emergency closure always wins; the regular hours text is kept for display.
  if (todayLog?.status === "CLOSED") {
    return buildStatusResult({
      isOpen: false,
      statusLabel: "Ditutup Sementara (Penutupan Darurat)",
      operatingHours: regularHoursText,
      notice: todayLog.reason_notice || null,
      isEmergencyClosed: true,
    });
  }

  // Custom hours replace the regular window when both custom times are present.
  if (todayLog?.status === "MODIFIED") {
    const notice = todayLog.reason_notice || null;

    if (todayLog.custom_open_time && todayLog.custom_close_time) {
      const isOpen = isWithinMinutes(
        currentTotalMinutes,
        todayLog.custom_open_time,
        todayLog.custom_close_time,
      );

      return buildStatusResult({
        isOpen,
        statusLabel: isOpen ? "Beroperasi (Jadwal Khusus)" : "Ditutup (Di Luar Jam Khusus)",
        operatingHours: `${formatTimeHHMM(todayLog.custom_open_time)} - ${formatTimeHHMM(todayLog.custom_close_time)} WIB (Jadwal Khusus)`,
        notice,
      });
    }

    return buildStatusResult({
      isOpen: isRegularOpenNow,
      statusLabel: regularLabel,
      operatingHours: regularHoursText,
      notice,
    });
  }

  // No log, OPEN log, or unknown status: follow the regular schedule as-is.
  return buildStatusResult({
    isOpen: isRegularOpenNow,
    statusLabel: regularLabel,
    operatingHours: regularHoursText,
    notice: null,
  });
}

/**
 * Impure edge: the only place the system clock is read.
 * `now` is injectable so tests can pass a fixed instant.
 */
export async function getOperationalStatus(now: Date = new Date()) {
  const { todayStr, dayOfWeek, currentTotalMinutes } = getWibTimeParts(now);

  try {
    const [schedule, todayLog] = await Promise.all([
      parkOperatingHours.get(dayOfWeek),
      parkOperationLogs.get(todayStr),
    ]);

    return computeOperationalStatus(currentTotalMinutes, schedule, todayLog);
  } catch {
    return computeOperationalStatus(currentTotalMinutes, null, null);
  }
}

export type OperationalStatusResponse = Awaited<ReturnType<typeof getOperationalStatus>>;
