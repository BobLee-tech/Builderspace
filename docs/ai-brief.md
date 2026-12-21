# AI 早报：怎么加一期

归档页 `/learn/ai-brief`，单期页 `/learn/ai-brief/<日期>-<am|pm>`，资源页最上面放最新一期，整张卡片点开就是那一期。内容是静态的，发版后上线。

## 平时：自动开 PR，回复「审过了」上线

早报仓库设了 `site.auto_pr`（见那边的 `references/config.md`），出完图就会在这里开一个 `brief/<日期>-<am|pm>` 的 PR，指派给审核人。

1. 打开 PR 下面 Vercel 评论里的预览，按 PR 里的清单对照原文核对。
2. 没问题就回复「审过了」。`.github/workflows/brief-approve.yml` 等检查通过后合并，几分钟后上线。要改就在 PR 里说，改稿重出图会更新同一个 PR。

早报仓库设了 `site.auto_review` 时不用等人：独立 AI 评审通过后，发布脚本用 `BobLee-tech` 账号自动回复「审过了」，PR 说明里附评审记录（改了什么、原文怎么说、这期最容易错在哪）。人随时可以在 PR 里提意见或自己回复。

只认 `BobLee-tech` 的回复，换审核人改那个文件的 `if`。草稿（「动手」还没实测）、改了 `src/content/briefs/` 以外文件的、fork 来的 PR 都不会合并。

## 手动加一期

1. 把早报仓库（`builderspace-brief`）里的 `issues/YYYY-MM-DD.json` 复制到 `src/content/briefs/`，改名为 `YYYY-MM-DD-am.json`（早报）或 `YYYY-MM-DD-pm.json`（晚报）。内容不用改。
2. 想提供「下载三张图」，把同一期的三张 PNG 也放进去，文件名照旧（`ai-brief-YYYY-MM-DD-am-1-product.png` …）。先压一遍，一张 300 KB 左右就够。没有图，按钮不出现。
3. 跑 `pnpm check`。字段缺了或拼错、链接不是 https、文件名和日期对不上，都会报错并写明是哪个文件。
4. 本地看一眼手机宽度，开 PR。

测试稿（`…-test.json`）不要放进来，文件名不对会直接报错。

## 页面会自动做的

- 编号、分类、最新一期和上一期、下一期都从 JSON 算出来。
- 标题末尾的句号会去掉。点新闻的任何地方都打开原文。
- 往期满 8 期后，按月份收起，并出现分类筛选。
- 图上手动加的换行会去掉，由网页自己排。
- 「动手」步骤里的「配文里那段」显示成「下面这段」，因为那段话就在步骤下面。
- 写了 `leads` 就在页尾注明选题线索（AIHOT 要求注明）。
- 没写 `tested` 就不显示「实测」。

## 在哪

- 读取和检查：`src/lib/briefs.ts`
- 页面：`src/app/learn/ai-brief/`
- 「对你」的楷体：`src/app/learn/ai-brief/kai/`，按字频切成小片，页面只下载用到的几片
