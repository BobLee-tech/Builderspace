"use client";

import { useState } from "react";
import { T, type Bi } from "@/components/t";
import type { Category } from "@/lib/briefs";
import { DayRow } from "./day-row";
import { monthLabel } from "./month";

export type ArchiveRow = {
  id: string;
  month: string;
  day: string;
  meta: Bi;
  title: string;
  /** The top story of each category the issue has. */
  byCategory: Partial<Record<Category, string>>;
};

/**
 * Many past issues: folded by month, the newest two open. Picking a category
 * shows that category's top story on every line.
 */
export function Archive({
  rows,
  categories,
}: {
  rows: ArchiveRow[];
  categories: { id: Category; label: Bi }[];
}) {
  const [cat, setCat] = useState<Category | null>(null);
  const shown = cat ? rows.filter((r) => r.byCategory[cat]) : rows;
  const months = [...new Set(shown.map((r) => r.month))];

  return (
    <>
      <div className="br-filters" role="group" aria-label="按分类看">
        {[{ id: null, label: { zh: "全部", en: "All" } }, ...categories].map(
          (c) => (
            <button
              key={c.id ?? "all"}
              type="button"
              className="chip"
              aria-pressed={cat === c.id}
              onClick={() => setCat(c.id)}
            >
              <T {...c.label} />
            </button>
          ),
        )}
      </div>
      {months.map((m, i) => {
        const days = shown.filter((r) => r.month === m);
        return (
          <details
            key={`${cat}-${m}`}
            className="br-month"
            open={cat !== null || i < 2}
          >
            <summary>
              <b>
                <T {...monthLabel(m)} />
              </b>
              <span>
                <T zh={`${days.length} 期`} en={`${days.length}`} />
              </span>
              <i aria-hidden />
            </summary>
            <div className="digest-list">
              {days.map((r) => (
                <DayRow
                  key={r.id}
                  id={r.id}
                  no={r.day}
                  meta={<T {...r.meta} />}
                  title={(cat && r.byCategory[cat]) || r.title}
                />
              ))}
            </div>
          </details>
        );
      })}
    </>
  );
}
