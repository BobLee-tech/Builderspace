import Link from "next/link";
import type { ReactNode } from "react";
import { T, type Bi } from "@/components/t";
import { Arr } from "@/components/fx/arr";
import {
  briefTitle,
  CATEGORY_LABEL,
  dayLine,
  itemTitle,
  monthDay,
  type Brief,
} from "@/lib/briefs";

// Laid out by ../learn.css, shared by Resources, the archive and each issue.

/** A section whose title stands beside what it holds (above it on phones). */
export function Split({
  id,
  title,
  sub,
  extra,
  children,
}: {
  id?: string;
  title: Bi;
  sub?: ReactNode;
  extra?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="split">
      <div className="split-side">
        <div>
          <h2 className="h2">
            <T {...title} />
          </h2>
          {sub && <p className="sub">{sub}</p>}
          {extra}
        </div>
      </div>
      <div className="split-main">{children}</div>
    </section>
  );
}

/** The newest issue: its date beside one card that opens it. */
export function LatestBrief({
  brief,
  title,
  link,
}: {
  brief: Brief;
  title: Bi;
  link?: ReactNode;
}) {
  // The big stories, one a category; a thin issue falls back to its first lines.
  const firsts = brief.sections.map(({ cat, items }) => ({ cat, i: items[0] }));
  const big = firsts.filter(({ i }) => i.kind === "lead");
  const tops = (big.length > 0 ? big : firsts).slice(0, 3);
  return (
    <section id="ai-brief" className="split newest">
      <div className="split-side">
        <div>
          <h2 className="h2">
            <T {...title} />
          </h2>
          <p className="newest-day">{monthDay(brief)}</p>
          <p className="sub">
            <T {...dayLine(brief)} />
          </p>
          {link}
        </div>
      </div>
      <div className="split-main">
        <Link
          href={`/learn/ai-brief/${brief.id}`}
          className="newest-card tap edge-lit"
        >
          <h3 lang="zh-CN">{briefTitle(brief)}</h3>
          <ul lang="zh-CN">
            {tops.map(({ cat, i }) => (
              <li key={i.n}>
                <small>
                  <T {...CATEGORY_LABEL[cat]} />
                </small>
                <span>{itemTitle(i)}</span>
              </li>
            ))}
          </ul>
          <span className="newest-foot">
            <small>
              <T {...contents(brief)} />
            </small>
            <Arr />
          </span>
        </Link>
      </div>
    </section>
  );
}

/** "一共 13 条，还有热门榜和动手" */
function contents(b: Brief): Bi {
  const n = b.sections.reduce((sum, s) => sum + s.items.length, 0);
  const also = [
    ...(b.boards.length > 0 ? [{ zh: "热门榜", en: "what’s trending" }] : []),
    ...(b.build ? [{ zh: "动手", en: "something to try" }] : []),
  ];
  const stories = `${n} ${n === 1 ? "story" : "stories"}`;
  return {
    zh: `一共 ${n} 条${also.length ? `，还有${also.map((a) => a.zh).join("和")}` : ""}`,
    en: `${stories}${also.length ? `, plus ${also.map((a) => a.en).join(" and ")}` : ""}`,
  };
}

/** The arrow after a linked title: on hover one flies off as another lands. */
export function Go({ to = "out" }: { to?: "out" | "on" }) {
  const glyph = to === "out" ? "↗" : "→";
  return (
    <>
      {"\u00a0"}
      <span className={`go ${to}`} aria-hidden>
        <b>{glyph}</b>
        <b>{glyph}</b>
      </span>
    </>
  );
}
