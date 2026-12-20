import type { Bi } from "@/components/t";

/** "2026-12" → "2026 年 12 月" / "December 2026" */
export function monthLabel(month: string): Bi {
  const [y, m] = month.split("-");
  return {
    zh: `${y} 年 ${Number(m)} 月`,
    en: new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-AU", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }),
  };
}
