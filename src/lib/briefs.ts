// The AI brief (AI 早报 / 晚报) at /learn/ai-brief. One issue is one JSON file
// in src/content/briefs, named <date>-am.json (morning) or <date>-pm.json
// (evening), exactly as the builderspace-brief repo writes it. The three images
// it renders can sit next to it (brief-images.ts); the issue then offers them
// as a download.
// docs/ai-brief.md is the checklist for adding one.

import { z } from "zod";

export const CATEGORIES = ["product", "model", "policy", "other"] as const;
export type Category = (typeof CATEGORIES)[number];
export type Slot = "am" | "pm";
type Bi = { zh: string; en: string };

export const CATEGORY_LABEL: Record<Category, Bi> = {
  product: { zh: "产品", en: "Products" },
  model: { zh: "模型", en: "Models" },
  policy: { zh: "政策", en: "Policy" },
  other: { zh: "其他", en: "More" },
};
export const SLOT_LABEL: Record<Slot, Bi> = {
  am: { zh: "早报", en: "Morning" },
  pm: { zh: "晚报", en: "Evening" },
};

/* ---------- the file ---------- */

const text = z.string().min(1);
const url = z.url({ protocol: /^https$/ });
const reminder = {
  flag: text.optional(),
  due: text.optional(),
  due_soft: z.boolean().optional(),
};
const lead = z.object({
  headline: text,
  body: text,
  take: text,
  date: text,
  source: text,
  url,
  ...reminder,
});
const row = z.object({
  text,
  url,
  source: text.optional(),
  ...reminder,
});
const board = z.object({
  when: text.optional(),
  items: z.array(z.object({ name: text, text, metric: text.optional(), url })),
});
// A story with a headline is a lead, any other a row. Checked one by one, so
// the message names the field that's wrong.
const story = z.unknown().transform((v, ctx) => {
  const isLead = typeof v === "object" && v !== null && "headline" in v;
  const r = (isLead ? lead : row).safeParse(v);
  if (r.success) return r.data;
  for (const { path, message } of r.error.issues)
    ctx.addIssue({ code: "custom", path, message });
  return z.NEVER;
});
const news = z.array(story).default([]);

// Strict, so a misspelt category can't quietly drop its stories.
const issueFile = z
  .strictObject({
    date: z.iso.date(),
    edition: z.enum(["daily", "weekend"]).default("daily"),
    range: text.optional(),
    slot: z.enum(["am", "pm"]).optional(),
    theme: text.optional(),
    leads: text.optional(),
    // Only the images use these (references/schema.md in builderspace-brief).
    issue: z.unknown().optional(),
    title: z.unknown().optional(),
    boards_title: z.unknown().optional(),
    sources: z.unknown().optional(),
    categories: z.unknown().optional(),
    product: news,
    model: news,
    policy: news,
    other: news,
    ph: board.optional(),
    github: board.optional(),
    build: z
      .object({
        title: text,
        tested: text.optional(),
        need: z.array(text).default([]),
        steps: z.array(text).min(1),
        copy: text.optional(),
        result: text.optional(),
        trap: text.optional(),
      })
      .optional(),
  })
  .refine((f) => CATEGORIES.some((c) => f[c].length > 0), {
    message: "an issue needs at least one story",
  });

/* ---------- what the pages draw ---------- */

export type Reminder = { label: string; due?: string; soft: boolean };
export type BriefItem = {
  /** 01, 02… through all four categories, as printed on the images. */
  n: string;
  title: string;
  url: string;
  source?: string;
  reminder?: Reminder;
} & (
  | { kind: "lead"; body: string; take: string; date: string }
  /** A line with no bold opening is all title, and `rest` is empty. */
  | { kind: "row"; rest: string }
);
export type BriefBoard = {
  title: Bi;
  when?: string;
  items: {
    rank: number;
    owner: string;
    name: string;
    text: string;
    metric?: string;
    url: string;
  }[];
};
export type Brief = {
  /** 2026-12-20-am: the file name and the address. */
  id: string;
  date: string;
  slot: Slot;
  weekend: boolean;
  theme?: string;
  /** Where the tips came from; AIHOT asks to be named. */
  tips?: string;
  sections: { cat: Category; items: BriefItem[] }[];
  boards: BriefBoard[];
  build?: {
    title: string;
    tested?: string;
    need: string[];
    steps: string[];
    copy?: string;
    /** A command to run, rather than words to send an AI. */
    command: boolean;
    result?: string;
    trap?: string;
  };
};

/**
 * The files break lines by hand to fit a 750px image. The page wraps on its
 * own, so a break goes, or becomes a space beside a Latin word or `code`.
 */
const unbreak = (s: string) =>
  s.replace(/\s*\n\s*/g, (br, at: number) => {
    const before = s.slice(0, at).replace(/\*+$/, "");
    const after = s.slice(at + br.length).replace(/^\*+/, "");
    const spaced =
      (/[\w`%.,:;!?)]$/.test(before) && /^[\w`($]/.test(after)) ||
      (/[\w`%]$/.test(before) && /^\p{Script=Han}/u.test(after)) ||
      (/\p{Script=Han}$/u.test(before) && /^[\w`$]/.test(after));
    return spaced ? " " : "";
  });

/**
 * A program and its arguments, or a variable being set: something to run. A
 * sentence for an AI can open with a Latin word too ("Claude，帮我…").
 */
const isCommand = (s: string) =>
  /^(\$ |\$env:|\.\/|cd |[A-Z_][A-Z0-9_]*=|[a-z][\w.-]*(\s+[\x21-\x7e]|$))/.test(
    // Comments above a command don't count.
    s.replace(/^(\s*#.*\n)+/, "").trim(),
  );

/** Titles on the site carry no full stop. */
const asTitle = (s: string) => unbreak(s).replace(/[。.]$/, "");

/** Steps point at the group post, where the command is; here it's below them. */
const onPage = (s: string) =>
  unbreak(s)
    .replace(/配文里(那|这)/g, "下面这")
    .replaceAll("配文里的", "下面的");

function reminderOf(i: z.infer<typeof row>): Reminder | undefined {
  if (!i.flag && !i.due) return undefined;
  return { label: i.flag ?? "截止", due: i.due, soft: i.due_soft ?? false };
}

const FILE_NAME = /(\d{4}-\d{2}-\d{2})-(am|pm)\.json$/;

/** One file, checked: a missing field or a wrong name stops the build here. */
export function parseBrief(path: string, data: unknown): Brief {
  const name = FILE_NAME.exec(path);
  if (!name)
    throw new Error(`${path}: name it <date>-am.json or <date>-pm.json`);
  const parsed = issueFile.safeParse(data);
  if (!parsed.success)
    throw new Error(`${path}:\n${z.prettifyError(parsed.error)}`);
  const f = parsed.data;
  const [, date, slot] = name as unknown as [string, string, Slot];
  if (f.date !== date || (f.slot && f.slot !== slot))
    throw new Error(`${path}: the date or slot inside doesn't match the name`);

  let n = 0;
  const sections = CATEGORIES.filter((c) => f[c].length > 0).map((cat) => ({
    cat,
    items: f[cat].map((i): BriefItem => {
      n++;
      const base = {
        n: String(n).padStart(2, "0"),
        url: i.url,
        source: i.source,
        reminder: reminderOf(i as z.infer<typeof row>),
      };
      if ("headline" in i)
        return {
          ...base,
          kind: "lead",
          title: asTitle(i.headline),
          body: unbreak(i.body),
          take: unbreak(i.take),
          date: i.date,
        };
      const line = unbreak(i.text);
      // "**Title**：the rest": the two sit on lines of their own. Bold that
      // runs on into the sentence isn't a title.
      const bold = /^\*\*(.+?)\*\*(?:[：:。]\s*|$)/.exec(line);
      return {
        ...base,
        kind: "row",
        title: asTitle(bold?.[1] ?? line),
        rest: bold ? line.slice(bold[0].length) : "",
      };
    }),
  }));

  const boards = (
    [
      [{ zh: "Product Hunt", en: "Product Hunt" }, f.ph],
      [{ zh: "GitHub 热门", en: "GitHub trending" }, f.github],
    ] as const
  ).flatMap(([title, b]): BriefBoard[] =>
    b && b.items.length > 0
      ? [
          {
            title,
            when: b.when,
            items: b.items.map((i, k) => {
              // On GitHub "owner/repo": the owner is printed smaller.
              const cut = b === f.github ? i.name.indexOf("/") + 1 : 0;
              return {
                rank: k + 1,
                owner: i.name.slice(0, cut),
                name: i.name.slice(cut),
                text: unbreak(i.text),
                metric: i.metric,
                url: i.url,
              };
            }),
          },
        ]
      : [],
  );

  return {
    id: `${date}-${slot}`,
    date,
    slot,
    weekend: f.edition === "weekend",
    theme: f.theme && asTitle(f.theme),
    tips: f.leads,
    sections,
    boards,
    build: f.build && {
      title: asTitle(f.build.title),
      tested: f.build.tested,
      need: f.build.need,
      steps: f.build.steps.map(onPage),
      copy: f.build.copy,
      command: isCommand(f.build.copy ?? ""),
      result: f.build.result && onPage(f.build.result),
      trap: f.build.trap && onPage(f.build.trap),
    },
  };
}

/* ---------- every issue ---------- */

const files = import.meta.glob<unknown>("../content/briefs/*.json", {
  eager: true,
  import: "default",
});

/** Newest first; the evening brief comes out after the morning one. */
export const allBriefs: Brief[] = Object.entries(files)
  .map(([path, data]) => parseBrief(path, data))
  .sort((a, b) => (a.id < b.id ? 1 : -1));

export const getBrief = (id: string) => allBriefs.find((b) => b.id === id);

/* ---------- text ---------- */

export type RichPart = { text: string; bold: boolean; code: boolean };

/** Splits **bold** and `code` (which can sit inside bold) into parts. */
export function richParts(s: string): RichPart[] {
  return s.split(/(\*\*.+?\*\*)/).flatMap((chunk) => {
    const bold = /^\*\*.+\*\*$/.test(chunk);
    return (bold ? chunk.slice(2, -2) : chunk)
      .split(/(`[^`]+`)/)
      .filter(Boolean)
      .map((part) => {
        const code = /^`.+`$/.test(part);
        return { text: code ? part.slice(1, -1) : part, bold, code };
      });
  });
}

export const plainText = (s: string) =>
  richParts(s)
    .map((p) => p.text)
    .join("");

/** A story's title in a list, where it isn't marked up. */
export const itemTitle = (i: BriefItem) => plainText(i.title);

/** What to call an issue in a list. */
export const briefTitle = (b: Brief) =>
  b.theme ?? itemTitle(b.sections[0].items[0]);

const WEEKDAYS = {
  zh: ["周日", "周一", "周二", "周三", "周四", "周五", "周六"],
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
};

/** "12.20" */
export const monthDay = (b: Pick<Brief, "date">) =>
  b.date.slice(5).replace("-", ".");

/** "周日 · 周末版" / "Sun · Weekend"; an evening issue says so. */
export function dayLine(b: Pick<Brief, "date" | "slot" | "weekend">): Bi {
  // The date is already a Sydney day, so no time zone comes into it.
  const day = new Date(`${b.date}T00:00:00Z`).getUTCDay();
  const pm = b.slot === "pm";
  return {
    zh: `${WEEKDAYS.zh[day]}${b.weekend ? " · 周末版" : ""}${pm ? ` · ${SLOT_LABEL.pm.zh}` : ""}`,
    en: `${WEEKDAYS.en[day]}${b.weekend ? " · Weekend" : ""}${pm ? ` · ${SLOT_LABEL.pm.en}` : ""}`,
  };
}
