import { Arr } from "@/components/fx/arr";
import { T } from "@/components/t";
import { Split } from "./ai-brief/parts";
import { ChristmasCover } from "./game-cover";
import "./games.css";

/** Games the club has made. The newest one takes the full column. */
export function Games() {
  return (
    <Split id="games" title={{ zh: "游戏", en: "Games" }}>
      {/* A static page behind a rewrite, so a plain link, not next/link. */}
      <a href="/christmas" className="game-lead tap edge-lit">
        <ChristmasCover />
        <div className="game-body">
          <div>
            <h3>
              <T
                zh={<Phrases of={["这个圣诞节，", "你会是哪一块拼图？"]} />}
                en="Which puzzle piece are you this Christmas?"
              />
            </h3>
            <p className="game-line">
              <T
                zh={
                  <Phrases
                    of={[
                      "礼盒一开，",
                      "拼图飞了满镇，",
                      "答十道题帮他们找回来",
                    ]}
                  />
                }
                en="Puzzle pieces are all over town. Answer ten questions to help find them"
              />
            </p>
          </div>
          <Arr />
        </div>
      </a>
    </Split>
  );
}

/** Chinese that wraps only between phrases: Safari's keep-all ignores commas. */
function Phrases({ of }: { of: string[] }) {
  return of.map((p) => (
    <span key={p} className="phrase">
      {p}
    </span>
  ));
}
