// Short copy for event pages, keyed by event slug. The event row (title, the
// one-line summary, time, place, capacity, sign-up deadline) lives in
// Supabase; this is the extra detail ops would otherwise paste into a
// description field. An event without an entry still gets a plain page.
//
// Only what participants should see goes here: no staffing, KPIs or names of
// guests who haven't confirmed.

import type { SeatGroup, SiteEvent } from "./types";

type Bi = { zh: string; en: string };

/** Icons the page can draw next to a short line (Phosphor, see page.tsx). */
export type EventIcon =
  | "code"
  | "sparkle"
  | "people"
  | "laptop"
  | "github"
  | "snack"
  | "prompt"
  | "live"
  | "intent"
  | "download"
  | "clock"
  | "play"
  | "box"
  | "wrench"
  | "notes";

/**
 * Wording while the event has no date (events.date_tbc): the row's
 * starts_at only places it, so the page says this instead.
 */
export type EventTbc = {
  /** The date column on /events and the strip, e.g. 下周 / Next week. */
  short: Bi;
  /** The "When" cell, with a note under it. */
  when: Bi;
  whenNote: Bi;
  /** Stands in for the location while that isn't set either. */
  where?: Bi;
  /** What's settled (done) and what isn't, in the side card. */
  status: { done: boolean; label: Bi; value: Bi }[];
  /** The side card's heading; "Date TBC." by default. */
  heading?: Bi;
};

/** Someone on the page: the guest, a host, a club. */
export type EventPerson = { initial: string; name: string; role: Bi };

/** A short item: a title, one line under it, an optional mono marker. */
export type EventLine = { mark?: string; title: Bi; sub?: Bi };

/**
 * Blocks under the intro, in order. Each holds short lines only; the page
 * draws them in the site's black / white / chrome.
 */
export type EventSection =
  /** Parts of the programme, each led by someone. */
  | {
      kind: "parts";
      heading: Bi;
      parts: { title: Bi; who: EventPerson; items: EventLine[] }[];
    }
  /** Cards in a grid; a `maybe` card is drawn as not yet certain. */
  | {
      kind: "cards";
      heading: Bi;
      /** Columns at full width; fewer as the page narrows. */
      cols: 2 | 3 | 4;
      items: {
        mark?: string;
        label?: string;
        title: Bi;
        sub: Bi;
        maybe?: boolean;
      }[];
    }
  /** Terms and what each one does, one row each. */
  | { kind: "terms"; heading: Bi; items: { term: string; sub: Bi }[] }
  /**
   * A rough run of the day, drawn to scale by minutes. With `start`
   * ("10:30", Sydney time), each step shows its clock time.
   */
  | {
      kind: "flow";
      heading: Bi;
      note?: Bi;
      start?: string;
      steps: { label: Bi; minutes: number; hands?: boolean; rest?: boolean }[];
    }
  /** A numbered build path; `room` steps are drawn hollow. */
  | {
      kind: "steps";
      heading: Bi;
      legend: { robot: Bi; room: Bi; note?: Bi };
      steps: { title: Bi; sub: Bi; room?: boolean }[];
    }
  /** What gets built: one Collector drawn as parts, with the counts. */
  | {
      kind: "collector";
      heading: Bi;
      fleet: { count: number; spare?: number; label: Bi; sub: Bi }[];
      layers: { label: Bi; title: Bi; sub?: Bi }[];
    }
  /** Who can come: one big line, and the help on hand. */
  | {
      kind: "bar";
      heading: Bi;
      quote: Bi[];
      sub: Bi;
      help: { icon: EventIcon; title: Bi; sub: Bi; tbc?: boolean }[];
    }
  /** The guest and their record. */
  | ({ kind: "guest"; heading: Bi } & EventHost)
  /** The hosts, one card each, their record as big figures. */
  | { kind: "hosts"; heading: Bi; hosts: EventHost[] };

/** Someone with a record: the guest, or one of the hosts. */
export type EventHost = {
  who: EventPerson;
  items: EventLine[];
  /** Another site opens in a new tab; a path on this site doesn't. */
  link?: { href: string; label: Bi };
};

/**
 * The day's live demo, replayed above the promises: the starter's tasks, each
 * done in its own round — a request said out loud, the agent's steps, then
 * the task ticked. The first round also puts the tags on.
 */
export type WorkboardDemo = {
  /** Who takes the spoken request, and who does the work. */
  voice: string;
  agent: string;
  tasks: { title: Bi; tag: string; ask: Bi; steps: Bi[] }[];
};

/** A page people open on the day, linked from the event page. */
export type EventTool = {
  href: string;
  /** The address as it's said out loud and printed on the slides. */
  short: string;
  icon: EventIcon;
  title: Bi;
  sub: Bi;
  /** Another site: opens in a new tab. */
  external?: boolean;
};

export type EventPage = {
  /**
   * The English title: a small line under the Chinese one, and the title
   * itself when the site is in English.
   */
  display: string;
  /** The one-line summary in English (the Chinese one is the event row's). */
  summaryEn: string;
  /** What it costs, shown with the time and place; left out while unknown. */
  cost?: Bi;
  /** No charge to attend; the event's search data says so. */
  free: boolean;
  /**
   * Takes the ticket at the top of /events while it's upcoming, even when
   * another event comes first (see featuredEvent).
   */
  featured?: boolean;
  costNote?: Bi;
  /** A line under the location, e.g. the building. */
  whereNote?: Bi;
  /** A line under the seat count, e.g. how the seats are split. */
  seatsNote?: Bi;
  /** More cells beside when / where / cost / seats. */
  facts?: { icon: EventIcon; label: Bi; value: Bi; note?: Bi }[];
  /** One or two words each, shown as tags beside the cost. */
  highlights: Bi[];
  hosts: Bi;
  /** While events.date_tbc is on. */
  tbc?: EventTbc;
  /** Sign-up happens on another site (the row's signup_url): its name and a line. */
  signupVia?: { name: string; note: Bi };
  /** The event's poster, in public/events/<slug>/, beside the sign-up button. */
  poster?: { src: string; width: number; height: number; alt: string };
  /** The live demo replayed above the promises (see WorkboardDemo). */
  workboard?: WorkboardDemo;
  /** Usernames the address bar in the hero types out, in turn. */
  handles?: string[];
  /** Short promises (three); under the address bar when there is one. */
  points?: { icon: EventIcon; title: Bi; sub: Bi }[];
  /** The heading over the promises; "You leave with" by default. */
  pointsHeading?: Bi;
  /** Blocks under the promises. */
  sections?: EventSection[];
  /** What to bring, a few words each. */
  bring?: { icon: EventIcon; label: Bi }[];
  /** Pages used on the day, at the top of the event page. */
  tools?: EventTool[];
  /** Ask for a GitHub username on sign-up (a build-along workshop). */
  asksGithub: boolean;
  /** Leave the coding question off the sign-up form (a talk or a lunch). */
  skipsCoding?: boolean;
  /** The three lines under the form; fill in, group chat, laptop by default. */
  signupSteps?: [Bi, Bi, Bi];
  /**
   * Seat groups that can sign up but aren't advertised: their seats sit on
   * top of the rest, and the head-counts on the site leave them out.
   */
  unlistedSeats?: SeatGroup[];
};

const putYourselfOnline: EventPage = {
  display: "Put yourself online.",
  summaryEn:
    "Bring a laptop, build a personal website with AI and publish it on GitHub Pages.",
  cost: { zh: "免费", en: "Free" },
  free: true,
  costNote: { zh: "有零食和水，不含午饭", en: "Snacks and water; no lunch" },
  highlights: [{ zh: "零基础", en: "No experience needed" }],
  hosts: {
    zh: "主办 BuilderSpace（UNSW）· 协办 ViberSpace（USYD）",
    en: "Hosted by BuilderSpace (UNSW) with ViberSpace (USYD)",
  },
  handles: ["yuki", "alex-chen", "mia-design", "your-name"],
  points: [
    {
      icon: "code",
      title: { zh: "零基础", en: "Zero experience" },
      sub: { zh: "不用会写代码", en: "No coding needed" },
    },
    {
      icon: "sparkle",
      title: { zh: "AI 做网站", en: "Built with AI" },
      sub: { zh: "生成、修改、上线", en: "Generate, refine, ship" },
    },
    {
      icon: "people",
      title: { zh: "一桌新朋友", en: "New friends" },
      sub: { zh: "按主题坐，一起做", en: "Sit by topic, build together" },
    },
  ],
  bring: [
    { icon: "laptop", label: { zh: "电脑和充电器", en: "Laptop and charger" } },
    {
      icon: "github",
      label: {
        zh: "GitHub 账号（已验证邮箱）",
        en: "GitHub account (email verified)",
      },
    },
    {
      icon: "snack",
      label: { zh: "不含午饭，有零食和水", en: "No lunch; snacks and water" },
    },
  ],
  tools: [
    {
      href: "/prompt",
      short: "builderspace.dev/prompt",
      icon: "prompt",
      title: { zh: "提示词网站", en: "Prompt builder" },
      sub: {
        zh: "选风格、填信息，复制整段提示词发给 AI，拿到第一版网站。",
        en: "Pick a style, fill in your details and copy the whole prompt for the AI.",
      },
    },
    {
      href: "/live/put-yourself-online",
      short: "builderspace.dev/live",
      icon: "live",
      title: { zh: "现场页", en: "Live page" },
      sub: {
        zh: "签到、最爱的 AI、意向、交网址、秀、反馈：主持人切到哪一步，这一页就换到哪一步。",
        en: "Check-in, favourite AI, next steps, hand-in, show and feedback: it follows the host step by step.",
      },
    },
    {
      href: "/intent",
      short: "builderspace.dev/intent",
      icon: "intent",
      title: { zh: "意向收集", en: "What's next" },
      sub: {
        zh: "嘉宾分享后扫这个码，说说接下来想和我们做什么。现场开着的时候随时能填。",
        en: "After the guest's talk: tell us what you'd like to do next. Open any time during the event.",
      },
    },
    {
      href: "https://echoagent.dev/#download",
      short: "echoagent.dev",
      icon: "download",
      title: { zh: "下载 Echo Agent", en: "Download Echo Agent" },
      sub: {
        zh: "没有付费 AI 也能用它做网站。目前只有 Mac 版（macOS 15 以上，Apple 芯片）。",
        en: "Build your site without a paid AI. Mac only for now (macOS 15+, Apple silicon).",
      },
      external: true,
    },
  ],
  asksGithub: true,
  // USYD students sign up through the partner society; non-students still
  // can here, but the page only shows the 42 UNSW seats.
  unlistedSeats: ["external"],
};

// 11/12 with ViberSpace (USYD): tickets on Humanitix, which has the details.
const aiStudyCareerTalk: EventPage = {
  display: "AI Study Session & Career Talk",
  summaryEn:
    "An engineer walks you through grad hiring, then AI turns a term of notes into one cheatsheet.",
  cost: { zh: "免费", en: "Free" },
  free: true,
  costNote: { zh: "在 Humanitix 领票", en: "Ticket on Humanitix" },
  whereNote: {
    zh: "Susan Wakil Health Building 四楼",
    en: "Level 4, Susan Wakil Health Building",
  },
  seatsNote: { zh: "先到先得", en: "First come, first served" },
  highlights: [
    { zh: "与 ViberSpace（USYD）联办", en: "With ViberSpace (USYD)" },
    { zh: "带电脑", en: "Bring a laptop" },
  ],
  hosts: {
    zh: "主办 ViberSpace（USYD）× BuilderSpace（UNSW）",
    en: "Hosted by ViberSpace (USYD) and BuilderSpace (UNSW)",
  },
  signupVia: {
    name: "Humanitix",
    note: {
      zh: "票务和最终时间地点以 Humanitix 为准",
      en: "Humanitix has the tickets and the final details",
    },
  },
  poster: {
    src: "/events/ai-study-career-talk/poster.jpg",
    width: 1280,
    height: 1707,
    alt: "Build your OFFER：AI 复习分享会 × 求职经验分享海报",
  },
  sections: [
    {
      kind: "parts",
      heading: { zh: "两段内容", en: "Two parts" },
      parts: [
        {
          title: { zh: "求职分享", en: "Career talk" },
          who: {
            initial: "L",
            name: "Luka",
            role: {
              zh: "软件工程师 · 近 2 年大厂经验",
              en: "Software engineer · ~2 years at a big tech firm",
            },
          },
          items: [
            {
              title: { zh: "校招通关地图", en: "The grad-hiring map" },
              sub: {
                zh: "秋招 / 春招节奏，笔试、测评、面试",
                en: "Autumn and spring rounds: tests, assessments, interviews",
              },
            },
            {
              title: {
                zh: "用 AI，不被 AI 用",
                en: "Use AI, don't get used by it",
              },
              sub: {
                zh: "AI 时代，工程师怎么找准位置",
                en: "Where an engineer stands now",
              },
            },
            {
              title: { zh: "内推 + 现场答疑", en: "Referrals + live Q&A" },
              sub: {
                zh: "开发岗，面向 CS / EE；国内校招为主，少量实习",
                en: "Dev roles for CS / EE; mostly China grad roles, some internships",
              },
            },
          ],
        },
        {
          title: { zh: "AI 复习工作坊", en: "AI study workshop" },
          who: {
            initial: "V",
            name: "ViberSpace (USYD)",
            role: { zh: "联办社团", en: "Co-hosting club" },
          },
          items: [
            {
              title: { zh: "现场演示", en: "Live demo" },
              sub: {
                zh: "用 AI 把一学期课件压成一页 Cheatsheet",
                en: "AI squeezes a term of slides into one cheatsheet",
              },
            },
            {
              title: { zh: "一起复习", en: "Study together" },
              sub: {
                zh: "做你自己的那一页，有问题当场问",
                en: "Make your own page, ask as you go",
              },
            },
            {
              title: { zh: "带上", en: "Bring" },
              sub: {
                zh: "电脑、充电器，和这学期的课件笔记",
                en: "Laptop, charger and this term's notes",
              },
            },
          ],
        },
      ],
    },
  ],
  asksGithub: false,
};

// Fri 13 Nov at MCIC, sign-up on Rubric. The programme follows the run-of-show draft: one
// live demo on a shared Workboard starter, then teams extend it.
const beyondChatgpt: EventPage = {
  display: "Beyond ChatGPT",
  featured: true,
  summaryEn:
    "Speak a request, watch Codex change a web app live, then extend it in teams.",
  free: false,
  facts: [
    {
      icon: "clock",
      label: { zh: "时长", en: "Length" },
      value: { zh: "3 小时", en: "3 hours" },
    },
    {
      icon: "people",
      label: { zh: "适合", en: "For" },
      value: { zh: "对 AI 好奇的人", en: "Anyone curious about AI" },
      note: { zh: "新手也行", en: "Beginners welcome" },
    },
  ],
  highlights: [
    { zh: "动手", en: "Hands-on" },
    { zh: "带电脑", en: "Bring a laptop" },
  ],
  hosts: {
    zh: "主办 BuilderSpace（UNSW）",
    en: "Hosted by BuilderSpace (UNSW)",
  },
  poster: {
    src: "/events/beyond-chatgpt/poster.jpg",
    width: 1280,
    height: 1707,
    alt: "Beyond ChatGPT 海报：11.13 周五 10:30–13:30，UNSW MCIC，扫码在 Rubric 报名",
  },
  signupVia: {
    name: "Rubric",
    note: {
      zh: "在 Rubric 报名，名额以 Rubric 为准",
      en: "Sign up on Rubric; it holds the seats",
    },
  },
  workboard: {
    voice: "MosMos",
    agent: "Codex",
    tasks: [
      {
        title: { zh: "准备 AI Workshop Demo", en: "Prep the workshop demo" },
        tag: "High",
        ask: {
          zh: "给每条任务加上 High、Medium、Low 优先级，别弄坏现有功能。",
          en: "Give every task a High, Medium or Low priority. Don't break anything.",
        },
        steps: [
          { zh: "读 index.html", en: "Read index.html" },
          { zh: "加上优先级标签", en: "Add priority tags" },
          { zh: "检查添加、勾选、进度", en: "Check add, tick, progress" },
        ],
      },
      {
        title: { zh: "整理活动任务", en: "Sort the event tasks" },
        tag: "Medium",
        ask: {
          zh: "把这段会议纪要里的待办整理出来，标上负责人和截止时间。",
          en: "Pull the to-dos out of these meeting notes, with owners and dates.",
        },
        steps: [
          { zh: "读会议纪要", en: "Read the notes" },
          { zh: "找出负责人和截止时间", en: "Find owners and dates" },
          { zh: "把这条标成完成", en: "Mark this one done" },
        ],
      },
      {
        title: { zh: "安排小组实践", en: "Plan the team build" },
        tag: "Low",
        ask: {
          zh: "按 A 到 D 四个方向，把报名的人分成小组。",
          en: "Split everyone who signed up into teams A to D.",
        },
        steps: [
          { zh: "读报名名单", en: "Read the sign-ups" },
          { zh: "按兴趣分成四组", en: "Group them by interest" },
          { zh: "把这条标成完成", en: "Mark this one done" },
        ],
      },
    ],
  },
  pointsHeading: { zh: "你会做什么", en: "What you'll do" },
  points: [
    {
      icon: "play",
      title: { zh: "看 AI 真动手", en: "Watch AI do the work" },
      sub: {
        zh: "Codex 现场读文件、改网页、自己检查",
        en: "Codex reads files, edits a page, checks it, live",
      },
    },
    {
      icon: "sparkle",
      title: { zh: "用说的写代码", en: "Code by voice" },
      sub: {
        zh: "MosMos 语音说需求，直接交给 Codex",
        en: "Say it in MosMos, hand it to Codex",
      },
    },
    {
      icon: "people",
      title: { zh: "分组改进", en: "Extend it in teams" },
      sub: {
        zh: "同一个 Starter，每组做一个能演示的改动",
        en: "One starter, one change each team can show",
      },
    },
  ],
  sections: [
    {
      kind: "terms",
      heading: { zh: "概念", en: "Concepts" },
      items: [
        {
          term: "Agent",
          sub: {
            zh: "围绕目标决定下一步，看结果，再接着做",
            en: "Decides the next step toward a goal, checks, keeps going",
          },
        },
        {
          term: "Harness",
          sub: {
            zh: "替 Agent 管文件、命令、上下文和权限",
            en: "Runs the files, commands, context and permissions",
          },
        },
        {
          term: "MCP",
          sub: {
            zh: "把 GitHub 这类外部数据接进来",
            en: "Plugs in outside data such as GitHub",
          },
        },
        {
          term: "Skill",
          sub: {
            zh: "把一次做成的方法，写成下次能复用的说明",
            en: "Turns a method that worked into one you can reuse",
          },
        },
        {
          term: "Automation",
          sub: {
            zh: "让同一件事按计划自己重复",
            en: "Repeats the same job on a schedule",
          },
        },
      ],
    },
    {
      kind: "cards",
      heading: { zh: "分组 · 四选一", en: "Teams · pick one" },
      cols: 4,
      items: [
        {
          mark: "A",
          label: "Agent",
          title: { zh: "给网页加功能", en: "Add a feature" },
          sub: {
            zh: "搜索、负责人或筛选，选一个",
            en: "Search, owners or filters: pick one",
          },
        },
        {
          mark: "B",
          label: "MosMos",
          title: { zh: "会议纪要变任务", en: "Notes into tasks" },
          sub: {
            zh: "从一段会议记录里提取待办",
            en: "Pull to-dos out of meeting notes",
          },
        },
        {
          mark: "C",
          label: "Skill",
          title: { zh: "写一个 Skill", en: "Write a Skill" },
          sub: {
            zh: "定好规则，换两份输入试一试",
            en: "Set the rules, test on two inputs",
          },
        },
        {
          mark: "D",
          label: "MCP",
          title: { zh: "接 GitHub Issues", en: "Pull in GitHub Issues" },
          sub: {
            zh: "进阶可选：Issue 直接变看板任务",
            en: "Advanced: Issues become board tasks",
          },
        },
      ],
    },
    {
      kind: "flow",
      heading: { zh: "流程", en: "Flow" },
      start: "10:30",
      steps: [
        { label: { zh: "开场", en: "Intro" }, minutes: 10 },
        { label: { zh: "概念", en: "Concepts" }, minutes: 20 },
        { label: { zh: "语音演示", en: "Live demo" }, minutes: 15 },
        { label: { zh: "MCP · Skill", en: "MCP · Skill" }, minutes: 15 },
        {
          label: { zh: "休息", en: "Break" },
          minutes: 10,
          rest: true,
        },
        {
          label: { zh: "分组动手", en: "Build" },
          minutes: 55,
          hands: true,
        },
        { label: { zh: "分享", en: "Show" }, minutes: 20 },
        {
          label: { zh: "自由开发 · 交流", en: "Open build" },
          minutes: 35,
          hands: true,
        },
      ],
    },
  ],
  bring: [
    { icon: "laptop", label: { zh: "电脑和充电器", en: "Laptop and charger" } },
    {
      icon: "sparkle",
      label: {
        zh: "一件想让 AI 帮忙的事（没有也行）",
        en: "A task you'd like AI to help with (optional)",
      },
    },
  ],
  asksGithub: false,
};

// A build party for Josh Whitkin's robotic installation. Josh says mid-
// November; whether the build is paid, later paid roles and the engineer's
// name aren't settled, so they stay off the page.
const theCollectors: EventPage = {
  display: "Build The Collectors.",
  summaryEn:
    "Assemble the robots of an art installation with robotic artist Josh Whitkin.",
  free: false,
  seatsNote: { zh: "两场，每场 10 人", en: "Two parties of 10" },
  facts: [
    {
      icon: "clock",
      label: { zh: "投入", en: "Time" },
      value: { zh: "两天 × 7 小时", en: "2 days × 7 hours" },
      note: { zh: "一场两天，两天都来", en: "Each party runs two days" },
    },
  ],
  highlights: [
    { zh: "Build Party", en: "Build party" },
    { zh: "零基础可", en: "No experience needed" },
  ],
  hosts: {
    zh: "主办 BuilderSpace（UNSW）· 嘉宾 Dr Josh Whitkin",
    en: "Hosted by BuilderSpace (UNSW) with Dr Josh Whitkin",
  },
  tbc: {
    short: { zh: "11 月中", en: "Mid-Nov" },
    when: { zh: "11 月中旬", en: "Mid-November" },
    whenNote: { zh: "暂定，具体日期待定", en: "Tentative; dates TBC" },
    status: [
      {
        done: true,
        label: { zh: "地点", en: "Place" },
        value: { zh: "UNSW Makerspace", en: "UNSW Makerspace" },
      },
      {
        done: true,
        label: { zh: "带队", en: "Lead" },
        value: { zh: "Dr Josh Whitkin", en: "Dr Josh Whitkin" },
      },
      {
        done: false,
        label: { zh: "日期", en: "Dates" },
        value: { zh: "11 月中旬，待定", en: "Mid-Nov, TBC" },
      },
      {
        done: false,
        label: { zh: "报名", en: "Sign-up" },
        value: { zh: "日期定了就在这里开", en: "Opens here with the dates" },
      },
    ],
  },
  sections: [
    {
      kind: "collector",
      heading: { zh: "要造什么", en: "What we're building" },
      fleet: [
        {
          count: 6,
          spare: 2,
          label: { zh: "台 Collector 机器人", en: "Collector robots" },
          sub: { zh: "6 台上场，2 台备用", en: "6 running, 2 spare" },
        },
        {
          count: 6,
          label: { zh: "台房间摄像头", en: "Room cameras" },
          sub: { zh: "装在展厅四周", en: "Around the room" },
        },
        {
          count: 5,
          spare: 2,
          label: { zh: "个手持信标", en: "Handheld beacons" },
          sub: { zh: "看时间决定", en: "If time allows" },
        },
      ],
      layers: [
        {
          label: { zh: "外皮", en: "Skin" },
          title: { zh: "羊毛毡", en: "Felted wool" },
        },
        {
          label: { zh: "身体", en: "Body" },
          title: {
            zh: "骨骼、关节、舵机、LED、羽毛",
            en: "Bones, hinges, servos, LEDs, feathers",
          },
          sub: {
            zh: "每台 4 个舵机：3 个关节，1 朵花",
            en: "Four servos each: three hinges, one flower",
          },
        },
        {
          label: { zh: "底座", en: "Base" },
          title: {
            zh: "泡沫板、控制器、电源、线材",
            en: "Foamcore, controller, power, wiring",
          },
        },
      ],
    },
    {
      kind: "cards",
      heading: { zh: "会用到的技术", en: "What you'll handle" },
      cols: 3,
      items: [
        {
          label: "Servo",
          title: { zh: "Feetech 舵机", en: "Feetech servos" },
          sub: {
            zh: "编号、对中，装进关节",
            en: "Set IDs, centre, fit in hinges",
          },
        },
        {
          label: "Print",
          title: { zh: "3D 打印零件", en: "3D-printed parts" },
          sub: {
            zh: "骨骼和关节，打孔、上螺丝",
            en: "Bones and hinges; drill, screw",
          },
        },
        {
          label: "Light",
          title: { zh: "LED 灯带", en: "LED strips" },
          sub: {
            zh: "走 12 V 线束，接进控制盒",
            en: "12 V harness into the controller",
          },
        },
        {
          label: "Tracking",
          title: { zh: "红外动作捕捉", en: "Infrared motion capture" },
          sub: { zh: "整套装置的追踪部分", en: "The installation's tracking" },
        },
        {
          label: "Camera",
          title: { zh: "摄像头", en: "Cameras" },
          sub: {
            zh: "房间里的和机器人鼻子上的",
            en: "In the room and on each nose",
          },
        },
        {
          label: "Beacon",
          title: { zh: "手持信标", en: "Handheld beacons" },
          sub: { zh: "看时间决定做不做", en: "Built if time allows" },
          maybe: true,
        },
      ],
    },
    {
      kind: "steps",
      heading: { zh: "搭建流程", en: "Build steps" },
      legend: {
        robot: { zh: "装一台机器人", en: "One robot" },
        room: { zh: "装房间里的部分", en: "The room around it" },
      },
      steps: [
        {
          title: { zh: "打印骨骼和关节", en: "Print bones and hinges" },
          sub: { zh: "PLA / ABS / PETG", en: "PLA, ABS or PETG" },
        },
        {
          title: { zh: "舵机编号、对中", en: "Set up the servos" },
          sub: { zh: "编号、画中线、贴标签", en: "ID, centre mark, label" },
        },
        {
          title: { zh: "装关节", en: "Build the hinges" },
          sub: { zh: "一个关节一个舵机", en: "One servo per hinge" },
        },
        {
          title: { zh: "身体：骨骼 + 关节", en: "Body: bones + hinges" },
          sub: { zh: "一节一节装上立柱", en: "Stack them up the column" },
        },
        {
          title: { zh: "装花", en: "The flower" },
          sub: { zh: "顶上第四个舵机", en: "The fourth servo, on top" },
        },
        {
          title: { zh: "控制盒与接线", en: "Controller and wiring" },
          sub: { zh: "电源、主控、走线", en: "Power, controller, cables" },
        },
        {
          title: { zh: "LED 灯带", en: "LED strips" },
          sub: { zh: "接 12 V 线束", en: "On a 12 V harness" },
        },
        {
          title: { zh: "整台测试", en: "Test the Collector" },
          sub: { zh: "每个关节动一遍", en: "Run every joint" },
        },
        {
          title: { zh: "底座", en: "The base" },
          sub: { zh: "泡沫板底座", en: "Foamcore base" },
        },
        {
          title: { zh: "房间摄像头", en: "Room cameras" },
          sub: { zh: "装在房间里", en: "Mounted around the room" },
          room: true,
        },
        {
          title: { zh: "鼻子摄像头", en: "Nose camera" },
          sub: { zh: "装在机器人上", en: "On the robot" },
          room: true,
        },
        {
          title: { zh: "手持信标", en: "Handheld beacons" },
          sub: { zh: "看时间决定做不做", en: "If time allows" },
          room: true,
        },
      ],
    },
    {
      kind: "bar",
      heading: { zh: "门槛", en: "Who can come" },
      quote: [
        { zh: "会拼 IKEA 家具，", en: "If you can build" },
        { zh: "玩过 Lego Technic，", en: "IKEA furniture or Lego Technic," },
        { zh: "就够了。", en: "you can build this." },
      ],
      sub: {
        zh: "不用会写代码，也不用懂电子。",
        en: "No coding or electronics needed.",
      },
      help: [
        {
          icon: "wrench",
          title: {
            zh: "工具和说明都备好",
            en: "Tools and instructions provided",
          },
          sub: {
            zh: "每一步都有图解手册",
            en: "Every step has an illustrated guide",
          },
        },
        {
          icon: "people",
          title: { zh: "艺术家本人带", en: "Led by the artist" },
          sub: {
            zh: "Dr Josh Whitkin 全程指导",
            en: "Dr Josh Whitkin guides the build",
          },
        },
        {
          icon: "sparkle",
          title: { zh: "机电工程师协助", en: "A mechatronics engineer" },
          sub: {
            zh: "计划另请一位，人选待定",
            en: "Planned; not yet confirmed",
          },
          tbc: true,
        },
      ],
    },
    {
      kind: "guest",
      heading: { zh: "嘉宾", en: "Guest" },
      who: {
        initial: "J",
        name: "Dr Josh Whitkin",
        role: {
          zh: "机器人艺术家 · 交互设计博士",
          en: "Robotic artist · PhD in interaction design",
        },
      },
      items: [
        {
          mark: "30y",
          title: {
            zh: "数字艺术、游戏、产品设计",
            en: "Digital art, games, product design",
          },
        },
        {
          mark: "50+",
          title: {
            zh: "商业游戏与数字产品",
            en: "Commercial games and products",
          },
          sub: {
            zh: "Hasbro · NVIDIA · EA · Sony · Autodesk",
            en: "Hasbro · NVIDIA · EA · Sony · Autodesk",
          },
        },
        {
          mark: "Work",
          title: { zh: "The Algorithm", en: "The Algorithm" },
          sub: {
            zh: "互动装置：观众用推杆和算法较劲",
            en: "An installation where people fight the feed with sliders",
          },
        },
      ],
      link: {
        href: "https://thealgorithmartwork.com/",
        label: { zh: "看 The Algorithm", en: "See The Algorithm" },
      },
    },
  ],
  asksGithub: false,
};

// Wed 9 Dec, a NeurIPS side event with UNSW Founders: a few startup pitches,
// then lunch and open networking. Sign-up here; the room is tentative.
const neuripsLunch: EventPage = {
  display: "NeurIPS Lunch: Founders × Researchers",
  featured: true,
  summaryEn:
    "A NeurIPS side event: startup pitches over lunch, connecting founders, investors, industry and leading researchers.",
  cost: { zh: "免费午餐", en: "Free lunch" },
  free: true,
  costNote: { zh: "还有软饮", en: "Soft drinks too" },
  whereNote: {
    zh: "Kensington 校区 · 暂定，最终地点以本页为准",
    en: "Kensington campus · tentative; this page has the final room",
  },
  facts: [
    {
      icon: "clock",
      label: { zh: "时长", en: "Length" },
      value: { zh: "90 分钟", en: "90 minutes" },
      note: { zh: "午饭时间，来去自由", en: "Over lunch; drop in or out" },
    },
  ],
  highlights: [{ zh: "与 UNSW Founders 合办", en: "With UNSW Founders" }],
  hosts: {
    zh: "主办 UNSW Founders × BuilderSpace（UNSW 创客社）",
    en: "Hosted by UNSW Founders and BuilderSpace (UNSW)",
  },
  pointsHeading: { zh: "当天会有", en: "On the day" },
  points: [
    {
      icon: "play",
      title: { zh: "创业路演", en: "Startup pitches" },
      sub: {
        zh: "创业团队现场介绍在做的产品",
        en: "Teams present what they're building",
      },
    },
    {
      icon: "people",
      title: { zh: "自由交流", en: "Open networking" },
      sub: {
        zh: "遇见研究方向相近的人，聊出合作",
        en: "Meet people in your field, find collaborators",
      },
    },
    {
      icon: "snack",
      title: { zh: "午餐软饮", en: "Lunch and drinks" },
      sub: { zh: "免费提供，边吃边聊", en: "On us, while you talk" },
    },
  ],
  sections: [
    {
      kind: "flow",
      heading: { zh: "流程", en: "Flow" },
      note: { zh: "大致安排，以现场为准", en: "Rough timing" },
      start: "12:00",
      steps: [
        { label: { zh: "创业路演", en: "Pitches" }, minutes: 45 },
        {
          label: { zh: "边吃边聊", en: "Lunch and talk" },
          minutes: 45,
          rest: true,
        },
      ],
    },
    {
      kind: "cards",
      heading: { zh: "欢迎来逛", en: "Who it's for" },
      cols: 4,
      items: [
        {
          label: "Investors",
          title: { zh: "投资人", en: "Investors" },
          sub: { zh: "看看早期团队", en: "Meet early teams" },
        },
        {
          label: "Industry",
          title: { zh: "业界伙伴", en: "Industry" },
          sub: { zh: "找合作，也找人", en: "Find partners and people" },
        },
        {
          label: "Research",
          title: { zh: "顶尖学者", en: "Leading researchers" },
          sub: { zh: "聊聊研究怎么落地", en: "Take research to market" },
        },
        {
          label: "NeurIPS",
          title: { zh: "NeurIPS 参会者", en: "NeurIPS attendees" },
          sub: { zh: "会场之外，来 UNSW 坐坐", en: "A break from the venue" },
        },
      ],
    },
    {
      kind: "hosts",
      heading: { zh: "两家主办", en: "The hosts" },
      hosts: [
        {
          who: {
            initial: "F",
            name: "UNSW Founders",
            role: {
              zh: "UNSW 创业孵化器",
              en: "UNSW's startup incubator",
            },
          },
          items: [
            {
              mark: "#1",
              title: { zh: "全澳第一孵化器", en: "Australia's top incubator" },
              sub: { zh: "2024 Startup Muster", en: "Startup Muster 2024" },
            },
            {
              mark: "132+",
              title: { zh: "加速器毕业团队", en: "Accelerator graduates" },
              sub: { zh: "2017 年以来", en: "Since 2017" },
            },
            {
              mark: "~$290M",
              title: { zh: "毕业后融资", en: "Raised after the program" },
              sub: { zh: "另有 3 次退出", en: "Plus 3 exits" },
            },
            {
              mark: "150+",
              title: { zh: "天使投资人", en: "Angel investors" },
              sub: { zh: "还有 500+ 业界导师", en: "And 500+ mentors" },
            },
          ],
          link: {
            href: "https://unswfounders.com/",
            label: { zh: "看 UNSW Founders", en: "See UNSW Founders" },
          },
        },
        {
          who: {
            initial: "B",
            name: "BuilderSpace",
            role: {
              zh: "UNSW 中英双语创客社",
              en: "Bilingual builders club at UNSW",
            },
          },
          items: [
            {
              mark: "200+",
              title: { zh: "成员", en: "Members" },
              sub: {
                zh: "从 UNSW 起步，中英双语",
                en: "Started at UNSW, bilingual",
              },
            },
            {
              mark: "3",
              title: { zh: "本学期 AI 工作坊", en: "AI workshops this term" },
              sub: {
                zh: "建站 · AI 复习 · Codex",
                en: "Websites, study, Codex live",
              },
            },
            {
              mark: "USYD",
              title: { zh: "跨校联办", en: "Across campuses" },
              sub: { zh: "与悉大 ViberSpace", en: "With ViberSpace" },
            },
            {
              mark: "Live",
              title: { zh: "成员项目广场", en: "Members' projects" },
              sub: {
                zh: "接入 GitHub 实时数据",
                en: "Each with live GitHub stats",
              },
            },
          ],
          link: {
            href: "/projects",
            label: { zh: "看成员项目", en: "See the projects" },
          },
        },
      ],
    },
  ],
  asksGithub: false,
  skipsCoding: true,
  signupSteps: [
    { zh: "30 秒填完", en: "30 s to fill in" },
    { zh: "微信确认地点", en: "We confirm the room on WeChat" },
    { zh: "中午来吃饭", en: "Come by for lunch" },
  ],
};

const PAGES: Record<string, EventPage> = {
  "put-yourself-online": putYourselfOnline,
  "ai-study-career-talk": aiStudyCareerTalk,
  "beyond-chatgpt": beyondChatgpt,
  "the-collectors": theCollectors,
  "neurips-lunch": neuripsLunch,
};

export function getEventPage(slug: string): EventPage | null {
  return PAGES[slug] ?? null;
}

/** For a TBC event without its own wording, or once its placeholder passed. */
const PLAIN_TBC: EventTbc = {
  short: { zh: "待定", en: "TBC" },
  when: { zh: "待定", en: "TBC" },
  whenNote: { zh: "日期定了就公布", en: "Date to be announced" },
  status: [],
};

/**
 * The "TBC" wording while the date isn't set: the page's own, until the
 * placeholder date passes (it may say "下周"), then the plain one.
 */
export function eventTbc(event: SiteEvent): EventTbc | null {
  if (!event.dateTbc) return null;
  const own = PAGES[event.slug]?.tbc;
  if (!own) return PLAIN_TBC;
  return event.tbcLapsed ? { ...PLAIN_TBC, where: own.where } : own;
}

/**
 * Where the event is, in both languages: the row's location, or the page's
 * stand-in while the event is still being placed.
 */
export function eventWhere(event: SiteEvent): Bi {
  const tbc = event.dateTbc ? PAGES[event.slug]?.tbc?.where : undefined;
  return tbc ?? { zh: event.location, en: event.location };
}

/**
 * An event's title and summary in both languages. English comes from the
 * event page; an event without one shows its Chinese row in both.
 */
export function eventCopy(event: {
  slug: string;
  title: string;
  summary: string | null;
}) {
  const page = PAGES[event.slug];
  return {
    title: { zh: event.title, en: page?.display ?? event.title },
    summary:
      event.summary === null
        ? null
        : { zh: event.summary, en: page?.summaryEn ?? event.summary },
  };
}

/**
 * The event for the ticket at the top of /events: a featured upcoming one
 * with a date, else the next dated one. `first` says whether it is also the
 * next event, so the ticket can say "Next up" or "Featured".
 */
export function featuredEvent<E extends SiteEvent>(
  upcoming: E[],
): { event: E; first: boolean } | null {
  const dated = upcoming.filter((e) => !e.dateTbc);
  const event =
    dated.find((e) => getEventPage(e.slug)?.featured) ?? dated[0] ?? null;
  return event ? { event, first: event === dated[0] } : null;
}
