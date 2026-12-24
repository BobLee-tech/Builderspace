"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import {
  createEased,
  hasFinePointer,
  prefersReducedMotion,
} from "@/components/fx/motion";

const ART = "/games/christmas";

/**
 * The game's cover as a small stage: the town, the two leads and the lost piece
 * sit at different depths and shift with the pointer, gliding back on leave.
 */
export function ChristmasCover() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const card = el?.closest<HTMLElement>(".tap");
    if (!el || !card || !hasFinePointer() || prefersReducedMotion()) return;
    const eased = createEased(
      { x: 0, y: 0 },
      (v) => {
        el.style.setProperty("--px", `${v.x.toFixed(2)}px`);
        el.style.setProperty("--py", `${v.y.toFixed(2)}px`);
      },
      { follow: 0.1 },
    );
    const move = (e: PointerEvent) => {
      const r = card.getBoundingClientRect();
      eased.aim({
        x: ((e.clientX - r.left) / r.width - 0.5) * -20,
        y: ((e.clientY - r.top) / r.height - 0.5) * -10,
      });
    };
    const leave = () => eased.rest();
    card.addEventListener("pointermove", move);
    card.addEventListener("pointerleave", leave);
    return () => {
      card.removeEventListener("pointermove", move);
      card.removeEventListener("pointerleave", leave);
      eased.stop();
    };
  }, []);

  return (
    <div ref={ref} className="gc" aria-hidden>
      <Image
        className="gc-bg"
        src={`${ART}/backdrop.webp`}
        alt=""
        fill
        sizes="(max-width: 760px) 100vw, 860px"
      />
      <i className="gc-snow" />
      <i className="gc-ground" />
      <Image
        className="gc-girl"
        src={`${ART}/girl.webp`}
        alt=""
        width={520}
        height={1086}
        sizes="240px"
      />
      <Image
        className="gc-boy"
        src={`${ART}/boy.webp`}
        alt=""
        width={520}
        height={969}
        sizes="240px"
      />
      <Image
        className="gc-piece"
        src={`${ART}/piece.webp`}
        alt=""
        width={300}
        height={311}
        sizes="96px"
      />
    </div>
  );
}
