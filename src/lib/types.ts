// Domain types mirror supabase/migrations/20261012000000_init.sql.
import type { CardDesign } from "./card-design";
import type { CardView } from "./members";
import type { NotifyPrefs } from "./notify";

export type EventKind =
  "workshop" | "build_night" | "demo_night" | "meetup" | "online" | "other";

export type ProjectStatus = "recruiting" | "building" | "demoed" | "paused";

export const ROLES = [
  "frontend",
  "backend",
  "design",
  "product",
  "tester",
] as const;
export type Role = (typeof ROLES)[number];

export const SKILLS = [
  "frontend",
  "backend",
  "design",
  "product",
  "beginner",
] as const;
export type Skill = (typeof SKILLS)[number];

export const WEEKLY_HOURS = ["lt2", "2to5", "gt5"] as const;
export type WeeklyHours = (typeof WEEKLY_HOURS)[number];

export const BLOCKERS = [
  "teammates",
  "coding",
  "time",
  "idea",
  "deploy",
  "other",
] as const;
export type Blocker = (typeof BLOCKERS)[number];

export const UPDATE_KINDS = ["commit", "demo", "post"] as const;
export type UpdateKind = (typeof UPDATE_KINDS)[number];

export const REFERRAL_SOURCES = [
  "xiaohongshu",
  "wechat",
  "friend",
  "poster",
  "other",
] as const;

// The nine core-team positions, grouped into three departments. The keys are
// stored in volunteer_applications.positions and checked by the database; the
// database still accepts the retired `secretary` and `finance` so older
// applications stay valid. Finance and admin are held by the organisers, not
// a department. Positions are listed only here so every one of them shows up
// on the form.
export const DEPARTMENTS = [
  {
    name: { zh: "运营部", en: "Operations" },
    positions: ["content", "design_media", "recruiting"],
  },
  {
    name: { zh: "技术部", en: "Tech" },
    positions: ["product", "web_tools", "teaching", "tech_explore"],
  },
  {
    name: { zh: "活动部", en: "Events" },
    positions: ["events", "partnerships"],
  },
] as const satisfies readonly { name: Bi; positions: readonly string[] }[];

export const VOLUNTEER_POSITIONS = DEPARTMENTS.flatMap((d) => d.positions);
export type VolunteerPosition = (typeof VOLUNTEER_POSITIONS)[number];

// Top-level comments on a project pick one; replies belong to their thread.
export const COMMENT_KINDS = ["join", "idea", "ask"] as const;
export type CommentKind = (typeof COMMENT_KINDS)[number];

export const EVENT_INTEREST = ["yes", "maybe", "no"] as const;
export type EventInterest = (typeof EVENT_INTEREST)[number];

/**
 * Where an event page stands: signing up here (open / closed), signing up
 * elsewhere (external), over (past), or not dated yet (tbc).
 */
export type EventPhase = "open" | "closed" | "past" | "external" | "tbc";

export type SiteEvent = {
  slug: string;
  title: string;
  kind: EventKind;
  startsAt: string;
  endsAt: string;
  location: string;
  summary: string | null;
  signupUrl: string | null;
  capacity: number | null;
  /** Set when people sign up on the event page; null for outside sign-up. */
  registrationClosesAt: string | null;
  /** Seats per group, e.g. { unsw: 30, usyd: 10 }; groups left out aren't open. */
  seatQuotas: Partial<Record<SeatGroup, number>> | null;
  /**
   * The date isn't set yet: startsAt / endsAt only place it (sorting, the
   * week on the strip). The site shows the page's "TBC" wording instead, with
   * no countdown, and leaves it out of the calendar feed and search data.
   */
  dateTbc: boolean;
  /**
   * Set by getEvents(): the date is still TBC but the placeholder has passed,
   * so the page's own wording ("下周", "11 月中") may be stale.
   */
  tbcLapsed?: boolean;
};

// Who a sign-up seat is for (event_registrations.seat_group). The form first
// asks whether you're a UNSW student; if not, which of the other groups.
export const SEAT_GROUPS = [
  "unsw",
  "usyd",
  "other_school",
  "external",
] as const;
export type SeatGroup = (typeof SEAT_GROUPS)[number];

/** How much coding someone has done (event_registrations.coding_level). */
export const CODING_LEVELS = ["none", "some", "yes"] as const;
export type CodingLevel = (typeof CODING_LEVELS)[number];

/** Public head-count for an event with on-site sign-up; numbers only. */
export type EventSignups = {
  confirmed: number;
  waitlist: number;
  /** Confirmed seats per group. */
  byGroup: Partial<Record<SeatGroup, number>>;
};

export const NO_SIGNUPS: EventSignups = {
  confirmed: 0,
  waitlist: 0,
  byGroup: {},
};

export type RegistrationStatus = "confirmed" | "waitlist";

// Project cards, updates and comments in both languages
// (20261024000000_bilingual_content.sql): the main fields are the Chinese side,
// ops add the English side by hand (docs/translation.md), and an empty English
// field falls back to the main one.
export type Lang = "zh" | "en";

/** The English side of a project's text; null where ops left it empty. */
export type ProjectEn = {
  name: string | null;
  pitch: string | null;
  problem: string | null;
  targetUser: string | null;
  nextStep: string | null;
};

export type Project = {
  slug: string;
  name: string;
  /** The one-line pitch on the card; null on projects from before it existed. */
  pitch: string | null;
  /** The longer intro, shown on the project page only. */
  problem: string | null;
  targetUser: string;
  status: ProjectStatus;
  neededRoles: Role[];
  nextStep: string | null;
  contact: string;
  ownerName: string;
  repoUrl: string | null;
  demoUrl: string | null;
  updatedAt: string;
  media: ProjectMedia;
  /** Visible comments, replies included; 0 for sample data and previews. */
  commentCount: number;
  /** Members who starred it; 0 for previews. */
  starCount: number;
  /** Absent on the submit form's preview. */
  en?: ProjectEn;
  /** The language showing a translation, marked "Translated"; null when the author wrote it. */
  translated?: Lang | null;
  /** The owner's member card, when a member submitted it and shows their card. */
  owner?: OwnerCard | null;
  /**
   * Tied to a member's account. Such a project without `owner` belongs to a
   * member who keeps their card off projects, so it shows only the name.
   */
  ownerLinked?: boolean;
};

/** What a project shows of its owner (project_owner_cards in the database). */
export type OwnerCard = { card: CardView; design: CardDesign };

/** A card its member keeps public (public_cards() in the database). */
export type PublicCard = OwnerCard & {
  handle: string;
  /** Slugs of their approved projects, oldest first. */
  projects: string[];
};

/** A project the signed-in member starred, newest star first. */
export type StarredProject = {
  slug: string;
  name: string;
  ownerName: string;
  starredAt: string;
};

/** A project the signed-in member owns, with its email settings (/me). */
export type MyProject = {
  slug: string;
  name: string;
  reviewStatus: "pending" | "approved" | "rejected";
  starCount: number;
  notify: NotifyPrefs;
};

/** Signed, short-lived URLs for an approved project's uploads. */
export type ProjectMedia = {
  coverUrl: string | null;
  /** object-position percentages for the 16:9 crop. */
  coverFocus: [number, number];
  videoUrl: string | null;
  videoPosterUrl: string | null;
  videoSeconds: number | null;
};

export const NO_MEDIA: ProjectMedia = {
  coverUrl: null,
  coverFocus: [50, 50],
  videoUrl: null,
  videoPosterUrl: null,
  videoSeconds: null,
};

/**
 * What GitHub says about a project's public repo (project_repos, synced hourly
 * by github_sync_run() in 20261108000000_project_repos.sql).
 */
export type RepoStats = {
  /** owner/repo */
  repo: string;
  stars: number;
  language: string | null;
  pushedAt: string | null;
  archived: boolean;
  /** Commits on the default branch in the week before the last sync, at most 100. */
  commits7d: number | null;
  syncedAt: string;
};

export type ProjectUpdate = {
  kind: UpdateKind;
  body: string;
  bodyEn: string | null;
  translated: Lang | null;
  url: string | null;
  occurredAt: string;
};

/** A visible comment; replies point at a top-level `parentId`. */
export type ProjectComment = {
  id: string;
  parentId: string | null;
  /** null for replies. */
  kind: CommentKind | null;
  nickname: string;
  body: string;
  bodyEn: string | null;
  translated: Lang | null;
  /** Marked by ops: the reply really is from the project owner. */
  isOwner: boolean;
  createdAt: string;
};

export type Tutorial = {
  /** Workshop the materials belong to, if ops linked one. */
  eventSlug: string | null;
  title: string;
  summary: string | null;
  slidesUrl: string | null;
  repoUrl: string | null;
  recordingUrl: string | null;
  publishedAt: string | null;
};

export type WeeklyPick = {
  kind: "news" | "campus_event";
  title: string;
  summary: string;
  sourceName: string;
  sourceUrl: string;
  pickedOn: string;
};

// Display labels in both languages; render with <T {...LABEL[key]} />.
type Bi = { zh: string; en: string };

export const EVENT_KIND_LABEL: Record<EventKind, Bi> = {
  workshop: { zh: "工作坊", en: "Workshop" },
  build_night: { zh: "Build Night", en: "Build Night" },
  demo_night: { zh: "Demo Night", en: "Demo Night" },
  meetup: { zh: "交流会", en: "Meetup" },
  online: { zh: "线上", en: "Online" },
  other: { zh: "其他", en: "Other" },
};

export const STATUS_LABEL: Record<ProjectStatus, Bi> = {
  recruiting: { zh: "招募中", en: "Recruiting" },
  building: { zh: "进行中", en: "Building" },
  demoed: { zh: "已 Demo", en: "Demoed" },
  paused: { zh: "暂停", en: "Paused" },
};

export const ROLE_LABEL: Record<Role, Bi> = {
  frontend: { zh: "前端", en: "Frontend" },
  backend: { zh: "后端", en: "Backend" },
  design: { zh: "设计", en: "Design" },
  product: { zh: "产品/商科", en: "Product / Business" },
  tester: { zh: "试用者", en: "Testers" },
};

export const SKILL_LABEL: Record<Skill, Bi> = {
  frontend: { zh: "前端", en: "Frontend" },
  backend: { zh: "后端", en: "Backend" },
  design: { zh: "设计", en: "Design" },
  product: { zh: "产品/商科", en: "Product / Business" },
  beginner: { zh: "零基础", en: "Total beginner" },
};

export const HOURS_LABEL: Record<WeeklyHours, Bi> = {
  lt2: { zh: "2h 以内", en: "Under 2h" },
  "2to5": { zh: "2–5h", en: "2–5h" },
  gt5: { zh: "5h 以上", en: "5h+" },
};

export const BLOCKER_LABEL: Record<Blocker, Bi> = {
  teammates: { zh: "没有队友", en: "No teammates" },
  coding: { zh: "不会写代码", en: "Couldn't code it" },
  time: { zh: "没时间", en: "No time" },
  idea: { zh: "没想好做什么", en: "Unsure what to build" },
  deploy: { zh: "不会部署上线", en: "Couldn't ship it" },
  other: { zh: "其他", en: "Other" },
};

export const UPDATE_KIND_LABEL: Record<UpdateKind, Bi> = {
  commit: { zh: "代码提交", en: "Commit" },
  demo: { zh: "Demo", en: "Demo" },
  post: { zh: "更新帖", en: "Update post" },
};

export const REFERRAL_LABEL: Record<(typeof REFERRAL_SOURCES)[number], Bi> = {
  xiaohongshu: { zh: "小红书", en: "Xiaohongshu" },
  wechat: { zh: "微信群 / 朋友圈", en: "WeChat" },
  friend: { zh: "朋友推荐", en: "A friend" },
  poster: { zh: "校园海报", en: "Campus poster" },
  other: { zh: "其他", en: "Other" },
};

export const COMMENT_KIND_LABEL: Record<CommentKind, Bi> = {
  join: { zh: "想加入", en: "Wants to join" },
  idea: { zh: "建议", en: "Suggestion" },
  ask: { zh: "提问", en: "Question" },
};

export const EVENT_INTEREST_LABEL: Record<EventInterest, Bi> = {
  yes: { zh: "想来", en: "I'm in" },
  maybe: { zh: "看时间", en: "Depends on timing" },
  no: { zh: "这次不来", en: "Not this time" },
};

export const SEAT_GROUP_LABEL: Record<SeatGroup, Bi> = {
  unsw: { zh: "UNSW", en: "UNSW" },
  usyd: { zh: "悉大 USYD", en: "USYD" },
  other_school: { zh: "其他学校", en: "Other universities" },
  external: { zh: "校外成员", en: "Non-students" },
};

export const CODING_LEVEL_LABEL: Record<CodingLevel, Bi> = {
  none: { zh: "暂时没有", en: "Not yet" },
  some: { zh: "学过一点", en: "A little" },
  yes: { zh: "有", en: "Yes" },
};

export const POSITION_LABEL: Record<VolunteerPosition, Bi> = {
  events: { zh: "活动", en: "Events" },
  content: { zh: "内容与渠道", en: "Content & channels" },
  design_media: { zh: "设计与影像", en: "Design & media" },
  partnerships: { zh: "对外合作", en: "Partnerships" },
  recruiting: { zh: "招募与成员发展", en: "Recruiting & member growth" },
  product: { zh: "产品与项目", en: "Product & projects" },
  web_tools: { zh: "网站与工具", en: "Website & tools" },
  teaching: { zh: "教学与支持", en: "Teaching & support" },
  tech_explore: { zh: "技术探索", en: "Tech exploration" },
};
