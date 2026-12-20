import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/page-head";
import { T } from "@/components/t";
import {
  allBriefs,
  briefTitle,
  CATEGORIES,
  CATEGORY_LABEL,
  dayLine,
  itemTitle,
} from "@/lib/briefs";
import { biText, pageMeta } from "@/lib/seo";
import { Archive, type ArchiveRow } from "./archive";
import { DayRow } from "./day-row";
import { monthLabel } from "./month";
import { LatestBrief, Split } from "./parts";
import "../learn.css";

export const metadata: Metadata = pageMeta("/learn/ai-brief", {
  title: "AI 早报 AI brief",
  description: biText(
    "AI 新闻按产品、模型、政策、其他整理，每条附原文。",
    "AI news sorted into products, models, policy and more, each with its source. In Chinese.",
  ),
});

/** From this many past issues on, they fold by month and can be filtered. */
const MANY = 8;

export default function BriefArchivePage() {
  const [latest, ...past] = allBriefs;
  const rows = past.map((b): ArchiveRow => ({
    id: b.id,
    month: b.date.slice(0, 7),
    day: b.date.slice(8),
    meta: dayLine(b),
    title: briefTitle(b),
    byCategory: Object.fromEntries(
      b.sections.map((s) => [s.cat, itemTitle(s.items[0])]),
    ),
  }));
  const months = new Set(rows.map((r) => r.month));
  const n = allBriefs.length;

  return (
    <div className="learn">
      <section className="learn-mast">
        <div className="wrap cloth">
          <PageHead
            path="learn/ai-brief"
            eyebrow={{
              zh: (
                <>
                  <Link href="/learn">资源</Link> / AI 早报
                </>
              ),
              en: (
                <>
                  <Link href="/learn">Resources</Link> / AI brief
                </>
              ),
            }}
            title={["Read the brief", "Then build"]}
            aside={[
              {
                k: { zh: "已出", en: "Issues" },
                v: { zh: `${n} 期`, en: String(n) },
              },
              {
                k: { zh: "分类", en: "Topics" },
                v: {
                  zh: `${CATEGORIES.length} 个`,
                  en: String(CATEGORIES.length),
                },
              },
              {
                k: { zh: "每条", en: "Each story" },
                v: { zh: "附原文", en: "Sourced" },
              },
            ]}
          />
        </div>
      </section>

      <div className="wrap">
        {latest && (
          <LatestBrief
            brief={latest}
            title={{ zh: "最新一期", en: "Latest issue" }}
          />
        )}
        {!latest ? (
          <p className="learn-first">
            <T zh="第一期准备中" en="The first issue is in the works" />
          </p>
        ) : rows.length === 0 ? (
          <p className="learn-first">
            <T
              zh="第一期，以后的每一期都收在这里"
              en="The first issue. Every one after it will be kept here"
            />
          </p>
        ) : (
          <Split
            id="past"
            title={{ zh: "往期", en: "Past issues" }}
            sub={
              rows.length < MANY && months.size === 1 ? (
                <T {...monthLabel(rows[0].month)} />
              ) : undefined
            }
          >
            {rows.length < MANY ? (
              <div className="digest-list">
                {rows.map((r) => (
                  <DayRow
                    key={r.id}
                    id={r.id}
                    no={
                      months.size > 1
                        ? r.id.slice(5, 10).replace("-", ".")
                        : r.day
                    }
                    meta={<T {...r.meta} />}
                    title={r.title}
                  />
                ))}
              </div>
            ) : (
              <Archive
                rows={rows}
                categories={CATEGORIES.filter((c) =>
                  rows.some((r) => r.byCategory[c]),
                ).map((id) => ({ id, label: CATEGORY_LABEL[id] }))}
              />
            )}
          </Split>
        )}
      </div>
    </div>
  );
}
