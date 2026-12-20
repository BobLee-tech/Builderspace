import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/page-head";
import { T, type Bi } from "@/components/t";
import { briefImages } from "@/lib/brief-images";
import {
  allBriefs,
  briefTitle,
  CATEGORY_LABEL,
  dayLine,
  getBrief,
  monthDay,
  SLOT_LABEL,
  type Brief,
  type BriefBoard,
  type BriefItem,
  type Category,
  type Reminder,
} from "@/lib/briefs";
import { pageMeta } from "@/lib/seo";
import { CopyItem, CopyPill, SaveImages } from "../actions";
import { DayRow } from "../day-row";
import { Go, Split } from "../parts";
import { Rich } from "../rich";
import { Toc, type TocEntry } from "../toc";
import "../../learn.css";
import "../brief.css";
import "../kai/kai.css";

// Every issue is prerendered whole and read outside any <Suspense>, like the
// event pages, so the HTML is the page itself and an unknown one is a 404.
export function generateStaticParams() {
  // The build refuses an empty list; with no issues yet, one that is a 404.
  if (allBriefs.length === 0) return [{ issue: "none" }];
  return allBriefs.map((b) => ({ issue: b.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/learn/ai-brief/[issue]">): Promise<Metadata> {
  const brief = getBrief((await params).issue);
  if (!brief) return {};
  return pageMeta(`/learn/ai-brief/${brief.id}`, {
    title: `AI ${SLOT_LABEL[brief.slot].zh} ${monthDay(brief)}`,
    description: brief.theme,
  });
}

/** Product and model sections say "AI 产品", as on the images. */
const heading = (cat: Category): Bi => {
  const { zh, en } = CATEGORY_LABEL[cat];
  return cat === "product" || cat === "model"
    ? { zh: `AI ${zh}`, en: `AI ${en.toLowerCase()}` }
    : { zh, en };
};

const BOARDS: Bi = { zh: "热门榜", en: "Trending" };

export default async function BriefPage({
  params,
}: PageProps<"/learn/ai-brief/[issue]">) {
  const brief = getBrief((await params).issue);
  if (!brief) notFound();
  const path = `/learn/ai-brief/${brief.id}`;
  const images = briefImages(brief.id);
  const toc: TocEntry[] = [
    ...brief.sections.map(({ cat, items }) => ({
      id: cat,
      label: CATEGORY_LABEL[cat],
      count: items.length,
    })),
    ...(brief.boards.length > 0 ? [{ id: "boards", label: BOARDS }] : []),
    ...(brief.build
      ? [{ id: "build", label: { zh: "动手", en: "Try it" } }]
      : []),
  ];
  // Newest first, so the next issue sits before this one.
  const at = allBriefs.indexOf(brief);
  const around = [
    { b: allBriefs[at - 1], label: { zh: "下一期", en: "Next" } },
    { b: allBriefs[at + 1], label: { zh: "上一期", en: "Previous" } },
  ].filter(({ b }) => b);

  return (
    <div className="learn br">
      <section className="learn-mast">
        <div className="wrap cloth">
          <PageHead
            path="learn/ai-brief"
            eyebrow={{
              zh: (
                <>
                  <Link href="/learn">资源</Link> /{" "}
                  <Link href="/learn/ai-brief">AI 早报</Link>
                </>
              ),
              en: (
                <>
                  <Link href="/learn">Resources</Link> /{" "}
                  <Link href="/learn/ai-brief">AI brief</Link>
                </>
              ),
            }}
            title={[
              { zh: `AI ${SLOT_LABEL[brief.slot].zh}`, en: "AI brief" },
              monthDay(brief),
            ]}
          />
          <div className="br-mast">
            <div>
              <p className="br-when">
                <T {...dayLine(brief)} />
                <span data-l="en" lang="en">
                  {" "}
                  · Written in Chinese
                </span>
              </p>
              {brief.theme && (
                <p className="br-theme" lang="zh-CN">
                  {brief.theme}
                </p>
              )}
            </div>
            <div className="br-acts">
              <CopyPill
                path={path}
                className="btn solid"
                label={{ zh: "分享本期", en: "Share" }}
                done={{ zh: "已复制链接", en: "Link copied" }}
              />
              {images.length > 0 && (
                <SaveImages images={images} className="btn ghost">
                  <T zh="下载三张图" en="Save the images" />
                </SaveImages>
              )}
            </div>
          </div>
        </div>
      </section>
      <Toc entries={toc} />

      <div className="wrap">
        {brief.sections.map(({ cat, items }) => (
          <Split
            key={cat}
            id={cat}
            title={heading(cat)}
            sub={
              <T
                zh={`${items.length} 条`}
                en={`${items.length} ${items.length === 1 ? "story" : "stories"}`}
              />
            }
          >
            {items.map((i) => (
              <Story key={i.n} item={i} path={path} />
            ))}
          </Split>
        ))}
        {brief.boards.length > 0 && (
          <Split id="boards" title={BOARDS}>
            <div className="br-boards">
              {brief.boards.map((b) => (
                <Board key={b.title.en} board={b} />
              ))}
            </div>
          </Split>
        )}
        {brief.build && <Build build={brief.build} weekend={brief.weekend} />}

        <footer className="br-end">
          {around.length > 0 && (
            <div className="digest-list">
              {around.map(({ b, label }) => (
                <DayRow
                  key={b.id}
                  id={b.id}
                  no={b.date.slice(8)}
                  meta={
                    <>
                      <T {...label} /> · <T {...dayLine(b)} />
                    </>
                  }
                  title={briefTitle(b)}
                />
              ))}
            </div>
          )}
          <div className="br-end-foot">
            {brief.tips && (
              <span>
                <T zh="选题线索" en="Tips from" /> {brief.tips}
              </span>
            )}
            <Link href="/learn/ai-brief" className="learn-link">
              <T zh="全部往期" en="All issues" /> →
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}

function Flag({ label, due, soft }: Reminder) {
  return (
    <span className={`br-flag${soft ? " soft" : ""}`}>
      {label}
      {due && <b>{due}</b>}
    </span>
  );
}

/** The title is the link to the source, and it covers the whole story. */
function TitleLink({ item }: { item: BriefItem }) {
  return (
    <h3>
      <a
        href={item.url}
        target="_blank"
        rel="noopener"
        className="title-link whole"
      >
        <span className="u">
          <Rich text={item.title} />
        </span>
        <Go />
      </a>
    </h3>
  );
}

function Story({ item: i, path }: { item: BriefItem; path: string }) {
  const id = `item-${i.n}`;
  const copy = <CopyItem path={`${path}#${id}`} />;
  if (i.kind === "lead")
    return (
      <article id={id} className="br-lead tap edge-lit" lang="zh-CN">
        <div className="br-meta">
          <span className="br-n">{i.n}</span>
          {i.reminder && <Flag {...i.reminder} />}
          <span>
            {i.source} · {i.date}
          </span>
          {copy}
        </div>
        <TitleLink item={i} />
        <p className="br-text">
          <Rich text={i.body} />
        </p>
        <div className="br-take">
          <span>
            <T zh="对你" en="For you" />
          </span>
          <p>
            <Rich text={i.take} />
          </p>
        </div>
      </article>
    );
  return (
    <article id={id} className="br-line" lang="zh-CN">
      <span className="br-n">{i.n}</span>
      <div>
        {i.reminder && <Flag {...i.reminder} />}
        <TitleLink item={i} />
        {(i.rest || i.source) && (
          <p className="br-text">
            <Rich text={i.rest} />
            {i.source && (
              <>
                {" "}
                <span className="br-src">{i.source}</span>
              </>
            )}
          </p>
        )}
      </div>
      {copy}
    </article>
  );
}

function Board({ board }: { board: BriefBoard }) {
  return (
    <div className="br-board">
      <div className="br-board-head">
        <h3>
          <T {...board.title} />
        </h3>
        {board.when && <span>{board.when}</span>}
      </div>
      {board.items.map((i) => (
        <a key={i.rank} href={i.url} target="_blank" rel="noopener">
          <span className="br-rank">{i.rank}</span>
          <b>
            <span className="u">
              {i.owner && <small>{i.owner}</small>}
              {i.name}
            </span>
          </b>
          {i.metric && <span className="br-metric">{i.metric}</span>}
          <span className="br-board-text" lang="zh-CN">
            {i.text}
          </span>
        </a>
      ))}
    </div>
  );
}

function Build({
  build: b,
  weekend,
}: {
  build: NonNullable<Brief["build"]>;
  weekend: boolean;
}) {
  return (
    <Split
      id="build"
      title={{
        zh: weekend ? "本周动手" : "今天动手",
        en: weekend ? "Try it this week" : "Try it today",
      }}
      sub={
        b.tested && (
          <>
            <T zh="实测" en="Took us" /> {b.tested}
          </>
        )
      }
      extra={
        <Image
          src="/mark-240.webp"
          alt=""
          width={240}
          height={154}
          className="br-duo"
        />
      }
    >
      <div className="br-build edge-lit" lang="zh-CN">
        <h3>{b.title}</h3>
        {b.need.length > 0 && (
          <p className="br-need">
            <span>
              <T zh="需要" en="You need" />
            </span>
            {b.need.join("、")}
          </p>
        )}
        <ol>
          {b.steps.map((s, k) => (
            <li key={k}>
              <span className="br-n" aria-hidden>
                {k + 1}
              </span>
              <p>
                <Rich text={s} />
              </p>
            </li>
          ))}
        </ol>
        {b.copy && (
          <div className="br-code">
            <div>
              {b.command ? (
                <T zh="命令" en="Command" />
              ) : (
                <T zh="发给 agent 的话" en="Prompt for your agent" />
              )}
              <CopyPill
                text={b.copy}
                className="btn ghost sm"
                label={
                  b.command
                    ? { zh: "复制命令", en: "Copy the command" }
                    : { zh: "复制这段话", en: "Copy the prompt" }
                }
                done={{ zh: "已复制", en: "Copied" }}
              />
            </div>
            <pre className={b.command ? undefined : "say"} tabIndex={0}>
              {b.copy}
            </pre>
          </div>
        )}
        {(b.result || b.trap) && (
          <dl>
            {b.result && (
              <div>
                <dt>
                  <T zh="跑通的样子" en="When it works" />
                </dt>
                <dd>
                  <Rich text={b.result} />
                </dd>
              </div>
            )}
            {b.trap && (
              <div>
                <dt>
                  <T zh="别踩" en="Watch out" />
                </dt>
                <dd>
                  <Rich text={b.trap} />
                </dd>
              </div>
            )}
          </dl>
        )}
      </div>
    </Split>
  );
}
