import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowDown,
  ArrowRight,
  CalendarBlank,
  MapPin,
  Ticket,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";
import { Arr } from "@/components/fx/arr";
import { EventSupport } from "@/components/partners";
import { SampleNotice } from "@/components/sample-notice";
import { T } from "@/components/t";
import { getEventDetail, getEvents } from "@/lib/data";
import { getEventMaterials } from "@/lib/event-materials";
import {
  eventCopy,
  eventTbc,
  eventWhere,
  getEventPage,
  type EventPage,
  type EventTool,
} from "@/lib/event-pages";
import { getEventResults } from "@/lib/event-results";
import { JsonLd } from "@/components/json-ld";
import { bi, biText, breadcrumbLd, eventLd, pageMeta } from "@/lib/seo";
import {
  dateStamp,
  formatDate,
  formatShortDate,
  formatTime,
  formatTimeRange,
} from "@/lib/format";
import { siteUrl } from "@/lib/site-url";
import {
  EVENT_KIND_LABEL,
  SEAT_GROUP_LABEL,
  type EventSignups,
  type SiteEvent,
} from "@/lib/types";
import { AddressBar } from "../address-bar";
import { TimeLeft } from "../countdown";
import {
  EVENT_ICONS as ICONS,
  eventIsFull,
  shownSeats,
  titleEms,
} from "../event-parts";
import { EventResultsSection } from "./results";
import { EventSections } from "./sections";
import { SignupDock, SignupFocus } from "./signup-dock";
import { SignupForm } from "./signup-form";
import { WorkboardDemo } from "./workboard-demo";
import "../events.css";
import "./event.css";

// Every published event is prerendered whole, with params read outside any
// <Suspense>, so the HTML is the page itself rather than a "Loading…" shell
// that the content replaces later. Coming back from /prompt or /live (full
// page loads), the browser restores the scroll on that first HTML; against
// the short shell it landed on the sign-up form. An event added after a deploy
// renders on its first visit and is cached from then on. Cache Components
// needs at least one param, hence the stand-in, which renders the 404.
export async function generateStaticParams() {
  const events = await getEvents();
  return events.length
    ? events.map(({ slug }) => ({ slug }))
    : [{ slug: "__none__" }];
}

export async function generateMetadata({
  params,
}: PageProps<"/events/[slug]">): Promise<Metadata> {
  const detail = await getEventDetail((await params).slug);
  if (!detail) return {};
  const { title, summary } = eventCopy(detail.event);
  return pageMeta(`/events/${detail.event.slug}`, {
    title: bi(title.zh, title.en),
    description: summary ? biText(summary.zh, summary.en) : undefined,
  });
}

export default async function EventPageRoute({
  params,
}: PageProps<"/events/[slug]">) {
  return <EventDetail slug={(await params).slug} />;
}

function Crumb() {
  return (
    <Link href="/events" className="crumb mono">
      ← <T zh="活动" en="Events" />
    </Link>
  );
}

async function EventDetail({ slug }: { slug: string }) {
  const detail = await getEventDetail(slug);
  if (!detail) notFound();
  const { event, signups, phase } = detail;
  const page = getEventPage(event.slug);
  const { title, summary } = eventCopy(event);
  const full = eventIsFull(event, signups);
  const calendarUrl = `${siteUrl.replace(/^https?:/, "webcal:")}/events.ics`;
  const { capacity, left, groups } = shownSeats(event, signups);
  const open = phase === "open" && event.registrationClosesAt !== null;
  const results = phase === "past" ? getEventResults(event.slug) : null;
  const materials = getEventMaterials(event.slug) !== null;
  // The page's "TBC" wording, while the date isn't set.
  const tbc = phase === "tbc" ? eventTbc(event) : null;

  return (
    <section className="sec first evp">
      {phase !== "tbc" && (
        <JsonLd
          data={eventLd({
            path: `/events/${event.slug}`,
            name: bi(title.zh, title.en),
            description: summary && biText(summary.zh, summary.en),
            startsAt: event.startsAt,
            endsAt: event.endsAt,
            location: event.location,
            free: page?.free ?? false,
            phase,
            full,
            signupUrl: event.signupUrl,
          })}
        />
      )}
      <JsonLd
        data={breadcrumbLd([
          { name: "活动 Events", path: "/events" },
          { name: title.zh, path: `/events/${event.slug}` },
        ])}
      />
      <div className="wrap">
        <div className="evp-bar mono">
          <Crumb />
          <span className="evp-rule" aria-hidden />
          <span className="mute">
            {EVENT_KIND_LABEL[event.kind].en} ·{" "}
            {tbc ? <T {...tbc.short} /> : formatShortDate(event.startsAt)} · SYD
          </span>
        </div>

        {/* Wide screens: read on the left, sign up on the right, the form
            pinned beside the intro. Narrow: intro, form, then the rest.
            Once it's over, the results run full width under the intro. */}
        <div
          className={`evp-grid${results ? " has-results" : ""}${open ? " has-form" : ""}`}
        >
          <header className="evp-intro">
            <div className="need">
              <span className="tag fill">
                <T {...EVENT_KIND_LABEL[event.kind]} />
              </span>
              {page?.cost && (
                <span className="tag">
                  <T {...page.cost} />
                </span>
              )}
              {page?.highlights.map((h) => (
                <span key={h.en} className="tag">
                  <T {...h} />
                </span>
              ))}
              {tbc && (
                <span className="tag dash">
                  <T zh="时间待定" en="Date TBC" />
                </span>
              )}
            </div>
            {(["zh", "en"] as const).map((l) => (
              <h1
                key={l}
                data-l={l}
                lang={l === "en" ? "en" : undefined}
                className="evp-title"
                style={{ "--ems": titleEms(title[l]) } as React.CSSProperties}
              >
                {title[l]}
              </h1>
            ))}
            {page && page.display !== event.title && (
              <p data-l="zh" className="evp-en mono mute">
                {page.display}
              </p>
            )}
            {summary && (
              <p className="evp-lede">
                <T {...summary} />
              </p>
            )}

            <dl className="evp-kv">
              <div>
                <CalendarBlank weight="light" size={18} aria-hidden />
                <dt className="mono mute">
                  <T zh="时间" en="When" />
                </dt>
                {tbc ? (
                  <dd>
                    <T {...tbc.when} />
                    <small className="mute">
                      <T {...tbc.whenNote} />
                    </small>
                  </dd>
                ) : (
                  <dd>
                    {formatDate(event.startsAt)}
                    <small className="mute">
                      {formatTimeRange(event.startsAt, event.endsAt)}
                    </small>
                  </dd>
                )}
              </div>
              <div>
                <MapPin weight="light" size={18} aria-hidden />
                <dt className="mono mute">
                  <T zh="地点" en="Where" />
                </dt>
                <dd>
                  <T {...eventWhere(event)} />
                  {page?.whereNote && (
                    <small className="mute">
                      <T {...page.whereNote} />
                    </small>
                  )}
                </dd>
              </div>
              {page?.cost && (
                <div>
                  <Ticket weight="light" size={18} aria-hidden />
                  <dt className="mono mute">
                    <T zh="费用" en="Cost" />
                  </dt>
                  <dd>
                    <T {...page.cost} />
                    {page.costNote && (
                      <small className="mute">
                        <T {...page.costNote} />
                      </small>
                    )}
                  </dd>
                </div>
              )}
              {capacity !== null && (
                <div>
                  <UsersThree weight="light" size={18} aria-hidden />
                  <dt className="mono mute">
                    <T zh="名额" en="Seats" />
                  </dt>
                  <dd>
                    <T zh={`${capacity} 人`} en={`${capacity}`} />
                    {groups.length > 0 && (
                      <small className="mute">
                        {groups.map(([g, n], i) => (
                          <span key={g}>
                            {i > 0 && " · "}
                            <T {...SEAT_GROUP_LABEL[g]} /> {n}
                          </span>
                        ))}
                      </small>
                    )}
                    {page?.seatsNote && (
                      <small className="mute">
                        <T {...page.seatsNote} />
                      </small>
                    )}
                  </dd>
                </div>
              )}
              {page?.facts?.map((f) => {
                const Glyph = ICONS[f.icon];
                return (
                  <div key={f.label.en}>
                    <Glyph weight="light" size={18} aria-hidden />
                    <dt className="mono mute">
                      <T {...f.label} />
                    </dt>
                    <dd>
                      <T {...f.value} />
                      {f.note && (
                        <small className="mute">
                          <T {...f.note} />
                        </small>
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
            {!results && page?.tools?.length ? (
              <Tools tools={page.tools} />
            ) : null}
          </header>

          <aside className="evp-side" id="signup">
            <div className="evp-panel surf">
              <div className="evp-panel-top">
                <h2 className="evp-h2">
                  {phase === "open" ? (
                    full ? (
                      "Waitlist open."
                    ) : (
                      "Save a seat."
                    )
                  ) : phase === "closed" ? (
                    "Sign-up closed."
                  ) : phase === "past" ? (
                    "That's a wrap."
                  ) : phase === "tbc" ? (
                    tbc?.heading ? (
                      <T {...tbc.heading} />
                    ) : (
                      "Date TBC."
                    )
                  ) : (
                    "See you there."
                  )}
                </h2>
                {phase !== "past" && phase !== "tbc" && (
                  <TimeLeft to={event.startsAt} chip />
                )}
              </div>
              {open && (
                <>
                  <TicketStub event={event} page={page} signups={signups} />
                  <SignupForm
                    slug={event.slug}
                    capacity={event.capacity}
                    seatQuotas={event.seatQuotas}
                    signups={signups}
                    asksGithub={page?.asksGithub ?? false}
                    asksCoding={!page?.skipsCoding}
                  />
                  <SignupFocus />
                </>
              )}
              {phase === "closed" && (
                <p className="evp-msg mute">
                  <T
                    zh="报名的同学请留意微信群里的确认消息。没报上也没关系，下一场活动会在这里和群里第一时间公布。"
                    en="If you signed up, watch the group chat for your confirmation. Missed it? The next event is announced here and in the group first."
                  />
                </p>
              )}
              {phase === "past" &&
                (results ? (
                  <>
                    <p className="evp-msg mute">
                      <T
                        zh="这场已经结束。大家做出来的网站都在下面，点开就能看。"
                        en="It's over. The sites people made are below, one click away."
                      />
                    </p>
                    <div className="evp-cta">
                      <a href="#results" className="btn solid primary">
                        <T zh="看活动成果" en="See the results" />{" "}
                        <ArrowDown weight="light" size="1.15em" aria-hidden />
                      </a>
                      {materials && (
                        <Link
                          href={`/learn/${event.slug}`}
                          className="btn ghost"
                        >
                          <T zh="带走资料包" en="Take the materials" /> <Arr />
                        </Link>
                      )}
                    </div>
                  </>
                ) : (
                  <p className="evp-msg mute">
                    <T
                      zh="活动成果整理好后会放在这一页，讲义和示例在资源页。"
                      en="Results go up on this page once they're ready; slides and examples are on Resources."
                    />{" "}
                    <Link href="/learn" className="text-link">
                      <T zh="去资源页" en="Resources" /> <Arr />
                    </Link>
                  </p>
                ))}
              {phase === "external" && event.signupUrl && (
                <ElsewhereSignup url={event.signupUrl} page={page} />
              )}
              {tbc && (
                <>
                  {tbc.status.length > 0 && (
                    <ul className="evp-todo">
                      {tbc.status.map((st) => (
                        <li
                          key={st.label.en}
                          className={st.done ? "done" : undefined}
                        >
                          <i aria-hidden />
                          <span className="mono mute">
                            <T {...st.label} />
                          </span>
                          <b>
                            <T {...st.value} />
                          </b>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="evp-go">
                    <a
                      href={calendarUrl}
                      className="btn solid primary evp-wide"
                    >
                      <T zh="订阅活动日历" en="Subscribe to the calendar" />{" "}
                      <Arr />
                    </a>
                    <p className="evp-note mute">
                      <T
                        zh="日期一定，它会出现在你的日历里。"
                        en="It shows up in your calendar once it's dated."
                      />
                    </p>
                  </div>
                </>
              )}
            </div>
          </aside>

          {results && <EventResultsSection results={results} />}

          <div className="evp-more">
            <EventSupport slug={event.slug} />
            {/* After the event the day's pages make way for the results. */}
            {results && page?.tools?.length ? (
              <Tools tools={page.tools} />
            ) : null}
            {page && (
              <>
                {(page.handles || page.workboard || page.points) && (
                  <div className="evp-sec">
                    <h2 className="evp-sec-h mono mute">
                      <T
                        {...(page.pointsHeading ?? {
                          zh: "离场时你会有",
                          en: "You leave with",
                        })}
                      />
                    </h2>
                    {page.handles && <AddressBar handles={page.handles} />}
                    {page.workboard && <WorkboardDemo demo={page.workboard} />}
                    {page.points && (
                      <ul className="evp-points">
                        {page.points.map((pt) => {
                          const Glyph = ICONS[pt.icon];
                          return (
                            <li key={pt.title.en}>
                              <Glyph weight="light" size={22} aria-hidden />
                              <b>
                                <T {...pt.title} />
                              </b>
                              <span className="mute">
                                <T {...pt.sub} />
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                )}
                {page.sections && <EventSections sections={page.sections} />}
                {page.bring && (
                  <div className="evp-sec">
                    <h2 className="evp-sec-h mono mute">
                      <T zh="带上" en="Bring" />
                    </h2>
                    <ul className="evp-bring">
                      {page.bring.map((b) => {
                        const Glyph = ICONS[b.icon];
                        return (
                          <li key={b.label.en}>
                            <Glyph weight="light" size={18} aria-hidden />
                            <T {...b.label} />
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
                <p className="mono mute evp-hosts">
                  <T {...page.hosts} />
                </p>
              </>
            )}
            {phase !== "past" && phase !== "tbc" && (
              <a
                href={calendarUrl}
                className="btn ghost"
                style={{ alignSelf: "start" }}
              >
                <T zh="加入日历" en="Add to calendar" /> <Arr />
              </a>
            )}
            <div>
              <SampleNotice />
            </div>
          </div>
        </div>
      </div>
      {open && (
        <SignupDock
          title={<T {...title} />}
          zh={`${formatDate(event.startsAt)}${left === null ? "" : ` · 剩 ${left} 个名额`}`}
          en={`${formatDate(event.startsAt)}${left === null ? "" : ` · ${left} seats left`}`}
          waitlist={full}
        />
      )}
    </section>
  );
}

/** Sign-up on another site: the poster, a line on what that site holds, the button. */
function ElsewhereSignup({
  url,
  page,
}: {
  url: string;
  page: EventPage | null;
}) {
  const via = page?.signupVia;
  return (
    <>
      {page?.poster && (
        <a
          href={page.poster.src}
          target="_blank"
          rel="noreferrer"
          className="evp-poster"
        >
          <Image
            src={page.poster.src}
            alt={page.poster.alt}
            width={page.poster.width}
            height={page.poster.height}
            sizes="(max-width: 900px) 100vw, 440px"
          />
        </a>
      )}
      <div className="evp-go">
        {via && (
          <p className="evp-note mute">
            <T {...via.note} />
          </p>
        )}
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="btn solid primary evp-wide"
        >
          {via ? (
            <T zh={`去 ${via.name} 报名`} en={`Get a ticket on ${via.name}`} />
          ) : (
            <T zh="去报名" en="Sign up" />
          )}{" "}
          <Arr diag />
        </a>
        {via && (
          <span className="mono mute evp-via">{new URL(url).hostname}</span>
        )}
      </div>
    </>
  );
}

/** Pages people open on the day, linked from the event page. */
function Tools({ tools }: { tools: EventTool[] }) {
  return (
    <div className="evp-sec evp-sec-tools">
      <h2 className="evp-sec-h mono mute">
        <T zh="当天用到" en="On the day" />
      </h2>
      <ul className="evp-tools">
        {tools.map((tool) => {
          const Glyph = ICONS[tool.icon];
          return (
            <li key={tool.href}>
              {/* A plain link: /prompt is a static file, not a route. */}
              <a
                href={tool.href}
                className="evp-tool"
                {...(tool.external
                  ? { target: "_blank", rel: "noreferrer" }
                  : {})}
              >
                <Glyph weight="light" size={22} aria-hidden />
                <b>
                  <T {...tool.title} />
                </b>
                <span className="mute">
                  <T {...tool.sub} />
                </span>
                <span className="mono evp-tool-url">
                  {tool.short}
                  <ArrowRight weight="light" size={16} aria-hidden />
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * The top of the sign-up card, drawn as a ticket stub: the date large, when,
 * where and what it costs, then the head-count and the deadline. A torn edge
 * separates it from the form.
 */
function TicketStub({
  event,
  page,
  signups,
}: {
  event: SiteEvent;
  page: EventPage | null;
  signups: EventSignups;
}) {
  const { capacity: cap, confirmed, left, groups } = shownSeats(event, signups);
  const closes = event.registrationClosesAt!;
  const stamp = dateStamp(event.startsAt);
  // A bare "0 signed up" with no limit says nothing; show it once it means something.
  const showCount = cap !== null || confirmed >= 10;
  return (
    <div className="evp-stub">
      <div className="evp-stub-main">
        <p className="evp-stub-date">
          <span className="mono mute">
            <T {...stamp.month} /> · <T {...stamp.weekday} />
          </span>
          <b>{stamp.day}</b>
        </p>
        <dl className="evp-stub-kv">
          <div>
            <dt className="mono mute">
              <T zh="时间" en="Time" />
            </dt>
            <dd>{formatTimeRange(event.startsAt, event.endsAt)}</dd>
          </div>
          <div>
            <dt className="mono mute">
              <T zh="地点" en="Place" />
            </dt>
            <dd>
              <T {...eventWhere(event)} />
            </dd>
          </div>
          {page?.cost && (
            <div>
              <dt className="mono mute">
                <T zh="费用" en="Cost" />
              </dt>
              <dd>
                <T {...page.cost} />
              </dd>
            </div>
          )}
        </dl>
      </div>
      {showCount && cap !== null && (
        <div
          className="evp-meter"
          role="img"
          aria-label={`${confirmed} / ${cap}`}
        >
          <i style={{ width: `${Math.min(confirmed / cap, 1) * 100}%` }} />
        </div>
      )}
      <p className="evp-stub-foot mono mute">
        {showCount && (
          <span>
            <T zh="已报名" en="Signed up" />{" "}
            <b>
              {confirmed}
              {cap !== null && ` / ${cap}`}
            </b>
          </span>
        )}
        {groups.map(([g, n]) => (
          <span key={g}>
            <T {...SEAT_GROUP_LABEL[g]} />{" "}
            <b>
              {signups.byGroup[g] ?? 0}/{n}
            </b>
          </span>
        ))}
        {left !== null && (
          <span>
            {left > 0 ? (
              <T zh={`剩 ${left} 个`} en={`${left} left`} />
            ) : (
              <T zh="名额已满" en="Full" />
            )}
          </span>
        )}
        {signups.waitlist > 0 && (
          <span>
            <T
              zh={`候补 ${signups.waitlist} 人`}
              en={`${signups.waitlist} waitlisted`}
            />
          </span>
        )}
        <span>
          <T
            zh={`${formatDate(closes)} ${formatTime(closes)} 截止报名`}
            en={`Closes ${formatDate(closes)} ${formatTime(closes)}`}
          />
        </span>
      </p>
      <i className="evp-tear" aria-hidden />
    </div>
  );
}
