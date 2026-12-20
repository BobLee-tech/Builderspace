import { describe, expect, it } from "vitest";
import { briefImages } from "./brief-images";
import {
  allBriefs,
  dayLine,
  itemTitle,
  parseBrief,
  plainText,
  richParts,
} from "./briefs";

const row = { text: "**标题**：内容", url: "https://example.com/a" };
const file = (over: object = {}) => ({
  date: "2026-01-05",
  product: [row],
  ...over,
});

describe("published briefs", () => {
  it("are there, newest first, one per address", () => {
    const ids = allBriefs.map((b) => b.id);
    expect(ids.length).toBeGreaterThan(0);
    expect(ids).toEqual([...new Set(ids)].sort().reverse());
  });

  for (const b of allBriefs) {
    const items = b.sections.flatMap((s) => s.items);
    it(`${b.id}: numbers run on through the categories`, () => {
      expect(items.map((i) => Number(i.n))).toEqual(items.map((_, i) => i + 1));
    });
    it(`${b.id}: no markup or group-post wording is left over`, () => {
      for (const i of items) expect(itemTitle(i)).toMatch(/^[^*`\n]+$/);
      for (const s of b.build?.steps ?? []) {
        expect(plainText(s)).not.toMatch(/[*`\n]/);
        expect(s).not.toContain("配文");
      }
    });
    it(`${b.id}: has all three images or none`, () => {
      expect([0, 3]).toContain(briefImages(b.id).length);
    });
  }
});

describe("parseBrief", () => {
  it("takes the slot from the name and drops empty categories", () => {
    const b = parseBrief("x/2026-01-05-pm.json", file({ model: [] }));
    expect(b.id).toBe("2026-01-05-pm");
    expect(b.slot).toBe("pm");
    expect(b.sections.map((s) => s.cat)).toEqual(["product"]);
  });

  it("refuses a test file, a date that doesn't match and a bad link", () => {
    expect(() => parseBrief("2026-01-05-test.json", file())).toThrow(/name it/);
    expect(() => parseBrief("2026-01-06-am.json", file())).toThrow(/match/);
    expect(() =>
      parseBrief(
        "2026-01-05-am.json",
        file({ product: [{ ...row, url: "javascript:alert(1)" }] }),
      ),
    ).toThrow(/2026-01-05-am/);
  });

  it("splits a line into its linked title and the rest", () => {
    const [item] = parseBrief("2026-01-05-am.json", file()).sections[0].items;
    expect(item).toMatchObject({ kind: "row", title: "标题", rest: "内容" });
  });

  it("drops the full stop after a title, and keeps a line without one", () => {
    const b = parseBrief(
      "2026-01-05-am.json",
      file({
        theme: "本周两件事。",
        product: [{ ...row, text: "没有加粗的一行。" }],
      }),
    );
    expect(b.theme).toBe("本周两件事");
    expect(b.sections[0].items[0]).toMatchObject({
      title: "没有加粗的一行",
      rest: "",
    });
  });

  it("calls a bare date a deadline", () => {
    const b = parseBrief(
      "2026-01-05-am.json",
      file({ product: [{ ...row, due: "1/14", due_soft: true }] }),
    );
    expect(b.sections[0].items[0].reminder).toEqual({
      label: "截止",
      due: "1/14",
      soft: true,
    });
  });

  it("removes the images' hand-made line breaks", () => {
    const b = parseBrief(
      "2026-01-05-am.json",
      file({ theme: "用 Claude\nCode 做，\n很快" }),
    );
    expect(b.theme).toBe("用 Claude Code 做，很快");
    const title = (text: string) =>
      itemTitle(
        parseBrief("2026-01-05-am.json", file({ product: [{ ...row, text }] }))
          .sections[0].items[0],
      );
    expect(title("换 `gpt-6`\n替换，\n`x`\n好")).toBe("换 gpt-6 替换，x 好");
    expect(title("一行\n两行")).toBe("一行两行");
  });

  it("only takes bold before a colon as the title", () => {
    const b = parseBrief(
      "2026-01-05-am.json",
      file({ product: [{ ...row, text: "**Claude**，发布了新东西" }] }),
    );
    expect(b.sections[0].items[0]).toMatchObject({ rest: "" });
    expect(itemTitle(b.sections[0].items[0])).toBe("Claude，发布了新东西");
  });

  it("refuses a misspelt category, and names a missing field", () => {
    const forImages = { issue: 7, title: "AI 早报", sources: ["OpenAI"] };
    expect(parseBrief("2026-01-05-am.json", file(forImages)).slot).toBe("am");
    expect(() =>
      parseBrief("2026-01-05-am.json", file({ polcy: [row] })),
    ).toThrow(/polcy/);
    expect(() =>
      parseBrief(
        "2026-01-05-am.json",
        file({ product: [row, { headline: "标题", url: row.url }] }),
      ),
    ).toThrow(/product\[1\]\.take/);
  });

  it("tells a command from words for an agent", () => {
    const command = (copy: string) =>
      parseBrief(
        "2026-01-05-am.json",
        file({ build: { title: "做", steps: ["一"], copy } }),
      ).build?.command;
    for (const c of [
      "npx cinetic init",
      'export KEY="粘贴你的key"\ncurl x',
      "M=a/b\ncurl x",
      'claude "帮我看看"',
      "cd 你的项目\nnpx cinetic",
      "# 安装\nnpx cinetic",
    ])
      expect(command(c), c).toBe(true);
    for (const c of [
      "Use Cinetic to make a clip",
      "Claude，帮我看看",
      "claude 帮我看看",
      "# 角色\n你是一个助手",
      "用 Cinetic 做",
    ])
      expect(command(c), c).toBe(false);
  });
});

describe("text", () => {
  it("finds code inside bold", () => {
    expect(richParts("**下线 `gpt-4o`**：换 `x`")).toEqual([
      { text: "下线 ", bold: true, code: false },
      { text: "gpt-4o", bold: true, code: true },
      { text: "：换 ", bold: false, code: false },
      { text: "x", bold: false, code: true },
    ]);
  });

  it("names the weekday of the date as written, and an evening issue", () => {
    const day = { date: "2026-12-20", weekend: true } as const;
    expect(dayLine({ ...day, slot: "am" }).zh).toBe("周日 · 周末版");
    expect(dayLine({ ...day, slot: "pm" }).en).toBe("Sun · Weekend · Evening");
  });
});
