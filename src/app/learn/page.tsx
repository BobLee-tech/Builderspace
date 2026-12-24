import type { Metadata } from "next";
import { biText, pageMeta } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { PageHead } from "@/components/page-head";
import { allBriefs } from "@/lib/briefs";
import { getEvents, getTutorials, getWeeklyPicks } from "@/lib/data";
import { getEventMaterials } from "@/lib/event-materials";
import { eventCopy } from "@/lib/event-pages";
import { getEventResults } from "@/lib/event-results";
import type { SiteEvent } from "@/lib/types";
import { formatDate, formatShortDate } from "@/lib/format";
import { T } from "@/components/t";
import { Go, LatestBrief, Split } from "./ai-brief/parts";
import { Games } from "./games";
import { Typewriter } from "./terminal";
import "./learn.css";

export const metadata: Metadata = pageMeta("/learn", {
  title: "资源 Resources",
  description: biText(
    "工作坊资料包、教程和每周推荐，零基础也能跟着做。",
    "Workshop kits, tutorials and weekly picks. Beginners welcome.",
  ),
});

export default async function LearnPage() {
  const [tutorials, picks, events] = await Promise.all([
    getTutorials(),
    getWeeklyPicks(),
    getEvents(),
  ]);
  const workshops = events.filter((e) => e.kind === "workshop").length;
  // Newest first, like the tutorials.
  const packs = events.filter((e) => getEventMaterials(e.slug)).reverse();

  return (
    <div className="learn">
      <section className="learn-mast">
        <div className="wrap">
          <PageHead
            path="learn"
            eyebrow={{ zh: "资源", en: "Resources" }}
            title={["Grab a kit", "Ship it"]}
            aside={[
              {
                k: { zh: "工作坊", en: "Workshops" },
                v: { zh: `${workshops} 期`, en: String(workshops) },
              },
              {
                k: { zh: "资料上线", en: "Materials" },
                v: { zh: "48 小时内", en: "Within 48h" },
              },
              {
                k: { zh: "精选", en: "Picks" },
                v: { zh: "不定期", en: "Now and then" },
              },
            ]}
          />
        </div>
      </section>

      <div className="wrap">
        {allBriefs.length > 0 && (
          <LatestBrief
            brief={allBriefs[0]}
            title={{ zh: "AI 早报", en: "AI brief" }}
            link={
              <Link href="/learn/ai-brief" className="learn-link">
                <T zh="看往期" en="Past issues" /> →
              </Link>
            }
          />
        )}

        <Games />

        <Split
          title={{ zh: "资料包", en: "Kits" }}
          sub={<T zh="工作坊后 48 小时内" en="Within 48h of a workshop" />}
        >
          <div className="kits">
            <article className="kit tap edge-lit">
              <div className="kit-term">
                <Typewriter />
              </div>
              <p className="sub">
                <T zh="一场工作坊 · 2 小时" en="One workshop · 2 hours" />
              </p>
              <h3>
                <Link href="/events" className="title-link whole">
                  <span className="u">
                    <T
                      zh="从一个想法到一个能发给朋友的链接"
                      en="From an idea to a link you can send a friend"
                    />
                  </span>
                  <Go to="on" />
                </Link>
              </h3>
              <p>
                <T
                  zh="把想法拆成 3 个功能，让 AI 写，自己逐行读懂，再部署到 Vercel。"
                  en="Split the idea into three features, let AI write them, read every line yourself, then deploy to Vercel."
                />
              </p>
            </article>

            {packs.map((e) => (
              <PackCard key={e.slug} event={e} />
            ))}
            {packs.length + tutorials.length === 0 ? (
              <p className="empty">
                <T
                  zh="首场工作坊结束后，讲义、示例仓库和录屏会出现在这里"
                  en="Slides, example repos and recordings appear here after the first workshop"
                />
              </p>
            ) : (
              tutorials.map((t) => (
                <article
                  key={t.title}
                  id={t.eventSlug ?? undefined}
                  className="kit edge-lit"
                >
                  {t.publishedAt && (
                    <p className="sub">{formatDate(t.publishedAt)}</p>
                  )}
                  <h3>{t.title}</h3>
                  {t.summary && <p>{t.summary}</p>}
                  <div className="links">
                    {t.slidesUrl && (
                      <ExtLink href={t.slidesUrl}>
                        <T zh="讲义" en="Slides" />
                      </ExtLink>
                    )}
                    {t.repoUrl && (
                      <ExtLink href={t.repoUrl}>
                        <T zh="示例仓库" en="Example repo" />
                      </ExtLink>
                    )}
                    {t.recordingUrl && (
                      <ExtLink href={t.recordingUrl}>
                        <T zh="录屏" en="Recording" />
                      </ExtLink>
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        </Split>

        <Split
          title={{ zh: "精选", en: "Picks" }}
          sub={
            <T zh="一篇资讯，加校内活动" en="One read, plus what’s on campus" />
          }
        >
          {picks.length === 0 ? (
            <p className="empty">
              <T zh="第一期精选筹备中" en="The first issue is in the works" />
            </p>
          ) : (
            <div className="digest-list">
              {picks.map((p, i) => (
                <a
                  key={p.sourceUrl}
                  className="dg"
                  href={p.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="dg-no">
                    {String(picks.length - i).padStart(2, "0")}
                  </span>
                  <span className="dg-main">
                    <small className="mute">
                      {formatShortDate(p.pickedOn)} ·{" "}
                      {p.kind === "news" ? (
                        <T zh="资讯" en="Read" />
                      ) : (
                        <T zh="校内活动" en="On campus" />
                      )}{" "}
                      · {p.sourceName}
                    </small>
                    <b>{p.title}</b>
                    <small className="mute">{p.summary}</small>
                  </span>
                  <span className="dg-go" aria-hidden>
                    ↗
                  </span>
                </a>
              ))}
            </div>
          )}
        </Split>
      </div>
    </div>
  );
}

/** Titles on this page carry no full stop. */
const noStop = (s: string) => s.replace(/[。.]$/, "");

/** An event's materials pack: a peek at the wall. The whole card opens it. */
function PackCard({ event }: { event: SiteEvent }) {
  const m = getEventMaterials(event.slug)!;
  const { title } = eventCopy(event);
  const shots = (getEventResults(event.slug)?.works ?? [])
    .filter((w) => !w.organiser)
    .slice(0, 3);
  return (
    <article id={event.slug} className="kit tap edge-lit">
      {shots.length > 0 && (
        <div className="kit-shots" aria-hidden>
          {shots.map((w) => (
            <Image
              key={w.url}
              src={w.shot}
              alt=""
              width={1280}
              height={800}
              sizes="(max-width: 760px) 50vw, 280px"
            />
          ))}
        </div>
      )}
      <p className="sub">{formatDate(event.startsAt)}</p>
      <h3>
        <Link href={`/learn/${event.slug}`} className="title-link whole">
          <span className="u">
            <T zh={noStop(title.zh)} en={noStop(title.en)} />
          </span>
          <Go to="on" />
        </Link>
      </h3>
      <p>
        <T {...m.lede} />
      </p>
    </article>
  );
}

function ExtLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="text-link">
      {children} ↗
    </a>
  );
}
