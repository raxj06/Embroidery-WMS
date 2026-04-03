import { format, subDays, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";

export function getTodayStr() {
  return format(new Date(), "yyyy-MM-dd");
}

export function getMonthRange() {
  const now = new Date();
  return {
    start: format(startOfMonth(now), "yyyy-MM-dd"),
    end: format(endOfMonth(now), "yyyy-MM-dd"),
  };
}

export function getLast7DaysRange() {
  const now = new Date();
  return {
    start: format(subDays(now, 7), "yyyy-MM-dd"),
    end: format(now, "yyyy-MM-dd"),
  };
}

export function isDateInRange(date: string, start: string, end: string) {
  const d = new Date(date);
  const s = new Date(start);
  const e = new Date(end);
  return isWithinInterval(d, { start: s, end: e });
}
