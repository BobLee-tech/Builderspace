"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Check, Copy } from "@phosphor-icons/react";
import { T, type Bi } from "@/components/t";
import type { BriefImage } from "@/lib/brief-images";

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // In-app browsers without the clipboard API.
    const box = document.createElement("textarea");
    box.value = text;
    box.style.cssText = "position:fixed;opacity:0";
    document.body.append(box);
    box.select();
    const ok = document.execCommand("copy");
    box.remove();
    return ok;
  }
}

type State = "idle" | "done" | "failed";

/** Copies `text`, or this site's address for `path`, and says so for a moment. */
function useCopy(source: { text: string } | { path: string }) {
  const [state, setState] = useState<State>("idle");
  useEffect(() => {
    if (state === "idle") return;
    const t = setTimeout(() => setState("idle"), 1600);
    return () => clearTimeout(t);
  }, [state]);
  const copy = async () => {
    const text =
      "text" in source ? source.text : new URL(source.path, location.href).href;
    setState((await writeClipboard(text)) ? "done" : "failed");
  };
  return [state, copy] as const;
}

const FAILED: Bi = { zh: "没复制上", en: "Couldn’t copy" };

export function CopyPill({
  label,
  done,
  className,
  ...source
}: { label: Bi; done: Bi; className: string } & (
  { text: string } | { path: string }
)) {
  const [state, copy] = useCopy(source);
  return (
    <button
      type="button"
      className={`${className}${state === "done" ? " on" : ""}`}
      onClick={copy}
    >
      <span aria-live="polite">
        <T
          {...(state === "done" ? done : state === "failed" ? FAILED : label)}
        />
      </span>
      {state === "done" && <Check size="1.05em" aria-hidden />}
    </button>
  );
}

/** The small round button of a story: copies a link straight to it. */
export function CopyItem({ path }: { path: string }) {
  const [state, copy] = useCopy({ path });
  return (
    <button
      type="button"
      className={`br-act${state === "done" ? " on" : ""}`}
      onClick={copy}
    >
      {state === "done" ? (
        <Check size={16} aria-hidden />
      ) : (
        <Copy weight="light" size={17} aria-hidden />
      )}
      <span className="sr-only" aria-live="polite">
        {state === "done" ? (
          <T zh="已复制链接" en="Link copied" />
        ) : state === "failed" ? (
          <T {...FAILED} />
        ) : (
          <T zh="复制这条的链接" en="Copy a link to this story" />
        )}
      </span>
    </button>
  );
}

function download(href: string, name: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  a.click();
}

/** One at a time: browsers drop downloads that start in the same instant. */
async function downloadAll(images: BriefImage[]) {
  for (const { src, name } of images) {
    download(src, name);
    await new Promise((r) => setTimeout(r, 300));
  }
}

/**
 * Saves the issue's images. Phones get the share sheet, which puts all three in
 * Photos at once; computers get three downloads.
 */
export function SaveImages({
  images,
  className,
  children,
}: {
  images: BriefImage[];
  className: string;
  children: ReactNode;
}) {
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    try {
      if (matchMedia("(pointer: coarse)").matches && navigator.canShare) {
        const files = await Promise.all(
          images.map(async ({ src, name }) => {
            const blob = await (await fetch(src)).blob();
            return new File([blob], name, { type: "image/png" });
          }),
        );
        if (navigator.canShare({ files })) {
          await navigator.share({ files });
          return;
        }
      }
      await downloadAll(images);
    } catch (e) {
      // Closing the share sheet is a choice; anything else falls back.
      if ((e as Error).name !== "AbortError") await downloadAll(images);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" className={className} onClick={save} disabled={busy}>
      {children}
    </button>
  );
}
