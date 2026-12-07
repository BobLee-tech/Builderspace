// All event times are shown in Sydney time, whatever the server's zone is.
const TZ = "Australia/Sydney";

const dateFmt = new Intl.DateTimeFormat("zh-CN", {
  timeZone: TZ,
  month: "numeric",
  day: "numeric",
  weekday: "short",
});
const shortDateFmt = new Intl.DateTimeFormat("zh-CN", {
  timeZone: TZ,
  month: "2-digit",
  day: "2-digit",
});
const timeFmt = new Intl.DateTimeFormat("en-AU", {
  timeZone: TZ,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const dayFmt = new Intl.DateTimeFormat("en-AU", {
  timeZone: TZ,
  day: "numeric",
});
const monthFmt = new Intl.DateTimeFormat("en-AU", {
  timeZone: TZ,
  month: "numeric",
});
const monthNameFmt = new Intl.DateTimeFormat("en-AU", {
  timeZone: TZ,
  month: "short",
});

const weekdayFmt = new Intl.DateTimeFormat("en-AU", {
  timeZone: TZ,
  weekday: "short",
});
const weekdayZhFmt = new Intl.DateTimeFormat("zh-CN", {
  timeZone: TZ,
  weekday: "short",
});

/** Parts of a date stamp: 21 · 10月 / Oct · 周三 / Wed */
export function dateStamp(iso: string) {
  const d = new Date(iso);
  return {
    day: dayFmt.format(d),
    month: { zh: `${monthFmt.format(d)}月`, en: monthNameFmt.format(d) },
    weekday: { zh: weekdayZhFmt.format(d), en: weekdayFmt.format(d) },
  };
}

/** 10/21周三 */
export function formatDate(iso: string): string {
  return dateFmt.format(new Date(iso));
}

/** 10/21 */
export function formatShortDate(iso: string): string {
  return shortDateFmt.format(new Date(iso));
}

/** 18:30 */
export function formatTime(iso: string): string {
  return timeFmt.format(new Date(iso));
}

/** 18:30 – 20:30 */
export function formatTimeRange(startIso: string, endIso: string): string {
  return `${timeFmt.format(new Date(startIso))} – ${timeFmt.format(new Date(endIso))}`;
}

const isoDayFmt = new Intl.DateTimeFormat("en-CA", { timeZone: TZ });

/** 2026-10-21, the Sydney day, with the year (for text read out of context). */
export function formatIsoDay(iso: string): string {
  return isoDayFmt.format(new Date(iso));
}
