import type { Busy, DayOff, ScheduleDay, Settings } from "./types";
import { fromMin, parseDay, toMin, ymd, yerevanNow } from "./format";

export function upcomingDays(horizon: number): string[] {
  const { day } = yerevanNow();
  const start = parseDay(day);
  return Array.from({ length: horizon }, (_, i) => ymd(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)));
}

export function freeSlots(
  day: string, duration: number, settings: Settings, schedule: ScheduleDay[], daysOff: DayOff[], busy: Busy[]
): string[] {
  const w = schedule.find((s) => s.weekday === parseDay(day).getDay());
  if (!w || !w.is_working || daysOff.some((d) => d.day === day)) return [];
  const start = toMin(w.start_time), end = toMin(w.end_time), step = settings.slot_step || 30;
  const bs = settings.break_start ? toMin(settings.break_start) : null;
  const be = settings.break_end ? toMin(settings.break_end) : null;
  const taken = busy.filter((b) => b.day === day).map((b) => [toMin(b.start_time), toMin(b.start_time) + b.duration_min]);
  const now = yerevanNow();
  const earliest = day === now.day ? now.minutes + settings.min_notice_minutes : -1;
  const out: string[] = [];
  for (let t = start; t + duration <= end; t += step) {
    if (bs !== null && be !== null && t < be && t + duration > bs) continue;
    if (taken.some(([a, b]) => t < b && t + duration > a)) continue;
    if (t < earliest) continue;
    out.push(fromMin(t));
  }
  return out;
}
