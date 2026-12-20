"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion, rafThrottle } from "@/components/fx/motion";
import { T, type Bi } from "@/components/t";

export type TocEntry = { id: string; label: Bi; count?: number };

/**
 * The issue's contents, kept under the top bar. A line glides to the section
 * being read; on phones the bar scrolls sideways to keep it in view.
 */
export function Toc({ entries }: { entries: TocEntry[] }) {
  const [at, setAt] = useState(entries[0]?.id);
  const bar = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLElement>(null);

  useEffect(() => {
    const els = entries.flatMap(({ id }) => document.getElementById(id) ?? []);
    // The last section past a line a third of the way down is the one being
    // read; above them all it is the first.
    const spy = rafThrottle(() => {
      const y = innerHeight * 0.34;
      const past = els.filter((el) => el.getBoundingClientRect().top <= y);
      setAt((past.at(-1) ?? els[0])?.id);
    });
    spy();
    addEventListener("scroll", spy, { passive: true });
    addEventListener("resize", spy);
    return () => {
      removeEventListener("scroll", spy);
      removeEventListener("resize", spy);
      spy.cancel();
    };
  }, [entries]);

  useEffect(() => {
    const box = bar.current;
    const a = box?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!box || !a) return;
    const place = () => {
      if (!line.current) return;
      line.current.style.width = `${a.offsetWidth}px`;
      line.current.style.transform = `translateX(${a.offsetLeft}px)`;
    };
    if (box.scrollWidth > box.clientWidth)
      box.scrollTo({
        left: a.offsetLeft - 20,
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    // The labels change width with the language and once the font is in.
    const ro = new ResizeObserver(place);
    for (const el of box.querySelectorAll("a")) ro.observe(el);
    place();
    return () => ro.disconnect();
  }, [at]);

  return (
    <nav className="br-toc" aria-label="本期目录">
      <div className="wrap">
        <div ref={bar}>
          {entries.map(({ id, label, count }) => (
            <a key={id} href={`#${id}`} aria-current={id === at || undefined}>
              <T {...label} />
              {count && <sup>{count}</sup>}
            </a>
          ))}
          <i ref={line} aria-hidden />
        </div>
      </div>
    </nav>
  );
}
