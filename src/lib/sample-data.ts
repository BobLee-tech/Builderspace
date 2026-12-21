import {
  DEFAULT_DESIGN,
  memberSeed,
  seededDesign,
  type CardDesign,
} from "./card-design";
import type { LookingFor, MemberSkill, Spark } from "./members";
import { teamLine, type CoreTeam, type TeamKey, type TeamPerson } from "./team";
import {
  NO_MEDIA,
  type Project,
  type PublicCard,
  type RepoStats,
  type SiteEvent,
  type Tutorial,
  type VolunteerPosition,
  type WeeklyPick,
} from "./types";

// Used only when Supabase is not configured (local dev, preview builds).
// No invented events or projects: the real events (the same rows as
// 20261018000000_event_registrations.sql and 20261106000000_november_events.sql)
// and CourseMate, the club's own product, are the only entries. Everything
// else comes from Supabase.

export const sampleEvents: SiteEvent[] = [
  {
    slug: "put-yourself-online",
    title: "做一个自己的个人网站",
    kind: "workshop",
    startsAt: "2026-10-22T10:00:00+11:00",
    endsAt: "2026-10-22T13:00:00+11:00",
    location: "UNSW MCIC",
    summary: "带上电脑，用 AI 做一个个人网站，发布到 GitHub Pages。",
    signupUrl: null,
    capacity: 52,
    registrationClosesAt: "2026-10-21T23:59:59+11:00",
    seatQuotas: { unsw: 42, external: 10 },
    dateTbc: false,
  },
  {
    slug: "ai-study-career-talk",
    title: "AI 复习分享会 × 求职经验分享",
    kind: "workshop",
    startsAt: "2026-11-12T14:15:00+11:00",
    endsAt: "2026-11-12T16:15:00+11:00",
    location: "USYD CreateSpace, Room 417",
    summary: "一线工程师拆解校招，再现场用 AI 把一学期压成一页 Cheatsheet。",
    signupUrl: "https://events.humanitix.com/ai-study-session-and-career-talk",
    capacity: 40,
    registrationClosesAt: null,
    seatQuotas: { unsw: 10, usyd: 30 },
    dateTbc: false,
  },
  {
    slug: "beyond-chatgpt",
    title: "Beyond ChatGPT",
    kind: "workshop",
    startsAt: "2026-11-13T10:30:00+11:00",
    endsAt: "2026-11-13T13:30:00+11:00",
    location: "UNSW MCIC",
    summary: "语音说需求，看 Codex 现场改网页，再分组做一个能演示的改动。",
    signupUrl: "https://campus.hellorubric.com/?eid=94176",
    capacity: null,
    registrationClosesAt: null,
    seatQuotas: null,
    dateTbc: false,
  },
  {
    slug: "neurips-lunch",
    title: "NeurIPS 午餐会：创业者 × 研究者",
    kind: "meetup",
    startsAt: "2026-12-09T12:00:00+11:00",
    endsAt: "2026-12-09T13:30:00+11:00",
    location: "UNSW MCIC",
    summary:
      "NeurIPS 周边午间交流会：创业团队路演，连接创业者、投资人、业界与顶尖学者。",
    signupUrl: null,
    capacity: null,
    registrationClosesAt: "2026-12-09T09:00:00+11:00",
    seatQuotas: null,
    dateTbc: false,
  },
  {
    slug: "the-collectors",
    title: "一起造机器人",
    kind: "workshop",
    startsAt: "2026-11-16T10:00:00+11:00",
    endsAt: "2026-11-16T17:00:00+11:00",
    location: "UNSW Makerspace",
    summary: "跟机器人艺术家 Josh Whitkin，把一件装置的机器人亲手装起来。",
    signupUrl: null,
    capacity: 20,
    registrationClosesAt: null,
    seatQuotas: null,
    dateTbc: false,
  },
];

export const sampleProjects: Project[] = [
  {
    slug: "coursemate",
    name: "CourseMate",
    pitch: "选课前，先看看上过的同学说这门课有多累",
    problem: "选课前想知道一门课的真实工作量，现在只能翻群聊记录。",
    targetUser: "授课型硕士新生",
    status: "building",
    neededRoles: ["tester", "backend"],
    nextStep: "邀请 20 位同学试用课程评价流程。",
    contact: "BuilderSpace 团队",
    ownerName: "BuilderSpace 团队",
    repoUrl: null,
    demoUrl: null,
    updatedAt: "2026-10-10T12:00:00+11:00",
    media: NO_MEDIA,
    commentCount: 0,
    starCount: 0,
    en: {
      name: null,
      pitch: "See how heavy a course really is before you pick it",
      problem:
        "Before picking a course you want to know its real workload, and right now the only way is digging through group chats.",
      targetUser: "New coursework master's students",
      nextStep: "Invite 20 classmates to try the course review flow.",
    },
    translated: "en",
  },
];

/** Repo stats for the sample project, so the page shows the Repo card. */
export const sampleRepos: Record<string, RepoStats> = {
  coursemate: {
    repo: "example/coursemate",
    stars: 12,
    language: "TypeScript",
    pushedAt: "2026-10-09T09:30:00+11:00",
    archived: false,
    commits7d: 8,
    syncedAt: "2026-10-10T12:00:00+11:00",
  },
};

export const sampleTutorials: Tutorial[] = [];
export const samplePicks: WeeklyPick[] = [];

// The three founders are the real ones (their profile pages live in
// founder-profiles.ts); the core team are placeholders whose names say what
// they are. No photos, and <SampleNotice /> sits above them. Ops has enough to
// page, so paging can be checked locally.
function placeholder(
  name: string,
  team: TeamKey,
  position: VolunteerPosition | null,
  spark: Spark,
  design: Partial<CardDesign> = {},
  profileSlug: string | null = null,
  dept: CoreTeam | null = team === "founder" ? null : team,
  memberNo: number | null = null,
): TeamPerson {
  return {
    id: `sample-${name.toLowerCase().replace(/\W+/g, "-")}`,
    slug: profileSlug ?? `sample-${name.toLowerCase().replace(/\W+/g, "-")}`,
    profileSlug,
    team,
    dept,
    position,
    title: team === "founder" ? "Co-President" : null,
    bio: null,
    bioEn: null,
    link: null,
    avatar: null,
    portrait: null,
    card: {
      nickname: name,
      schoolDegree: "",
      major: teamLine(team),
      skills: [],
      spark,
      memberNo,
      seal: null,
      building: null,
      lookingFor: [],
    },
    design: { ...DEFAULT_DESIGN, ...design },
  };
}

export const sampleTeam: TeamPerson[] = [
  // Founders also hold a card in one department, numbered by when they joined.
  placeholder("Xin He", "founder", "content", "vivi", {}, "xin", "ops", 55),
  placeholder(
    "Evan Jia",
    "founder",
    "partnerships",
    "lumi",
    { tint: "lumi" },
    "evan",
    "events",
    1,
  ),
  placeholder(
    "Bob Lee",
    "founder",
    "web_tools",
    "geo",
    { material: "chrome" },
    "bob",
    "tech",
    11,
  ),
  placeholder("Ops 1", "ops", "content", "momo", {
    tint: "momo",
    pattern: "topo",
  }),
  placeholder("Ops 2", "ops", "design_media", "kiko", {
    material: "glass",
    tint: "kiko",
  }),
  placeholder("Ops 3", "ops", "recruiting", "vivi", {
    tint: "vivi",
    pattern: "dots",
  }),
  placeholder("Ops 4", "ops", "content", "geo", { material: "carbon" }),
  placeholder("Ops 5", "ops", "design_media", "lumi", {
    tint: "lumi",
    pattern: "grid",
  }),
  placeholder("Ops 6", "ops", "recruiting", "momo", {
    material: "chrome",
    tint: "momo",
  }),
  placeholder("Tech 1", "tech", "product", "geo", {
    tint: "geo",
    pattern: "grid",
  }),
  placeholder("Tech 2", "tech", "web_tools", "kiko", {
    material: "carbon",
    tint: "kiko",
  }),
  placeholder("Tech 3", "tech", "teaching", "momo", { pattern: "puzzle" }),
  placeholder("Events 1", "events", "events", "vivi", {
    material: "glass",
    tint: "vivi",
  }),
  placeholder("Events 2", "events", "partnerships", "lumi", {
    pattern: "topo",
  }),
];

// Placeholder members for the wall on /people and /m/<handle>: same rule as
// the team above, every name says what it is.
const sampleMember = (
  no: number,
  spark: Spark,
  skills: MemberSkill[],
  lookingFor: LookingFor[],
  seal: string | null = null,
): PublicCard => ({
  handle: `builder-${no}`,
  card: {
    nickname: `Builder ${no}`,
    schoolDegree: seal ? "UNSW" : "",
    major: "",
    skills,
    spark,
    memberNo: no,
    seal,
    building: no === 1 ? "CourseMate" : null,
    lookingFor,
  },
  design: seededDesign(memberSeed(no)).design,
  projects: no === 1 ? ["coursemate"] : [],
});

export const samplePublicCards: PublicCard[] = [
  sampleMember(1, "vivi", ["web", "ai"], ["design"], "UNSW"),
  sampleMember(2, "lumi", ["uiux", "visual"], ["dev"]),
  sampleMember(3, "geo", ["backend"], ["product", "team"], "UNSW"),
  sampleMember(4, "momo", ["growth", "content"], ["friends"]),
  sampleMember(5, "kiko", ["hw"], ["learn"], "STUDENT"),
  sampleMember(6, "lumi", ["newbie"], ["learn", "friends"]),
];
