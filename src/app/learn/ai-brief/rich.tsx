import { richParts } from "@/lib/briefs";

/** Issue text: **bold** and `code`, which keeps its hyphens on one line. */
export function Rich({ text }: { text: string }) {
  return richParts(text).map((p, i) => {
    // A whole command may still wrap; a model or package name may not.
    const inner = p.code ? (
      <code className={p.text.length > 24 ? "long" : undefined}>{p.text}</code>
    ) : (
      p.text
    );
    return p.bold ? (
      <strong key={i}>{inner}</strong>
    ) : (
      <span key={i}>{inner}</span>
    );
  });
}
