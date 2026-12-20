import Link from "next/link";
import type { ReactNode } from "react";

/** One issue as a line, wiped white by the pointer like the site's lists. */
export function DayRow({
  id,
  no,
  meta,
  title,
}: {
  id: string;
  no: string;
  meta: ReactNode;
  title: string;
}) {
  return (
    <Link href={`/learn/ai-brief/${id}`} className="dg">
      <span className="dg-no">{no}</span>
      <span className="dg-main">
        <small className="mute">{meta}</small>
        <b lang="zh-CN">{title}</b>
      </span>
      <span className="dg-go" aria-hidden>
        →
      </span>
    </Link>
  );
}
