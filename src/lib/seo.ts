// Search and AI-answer metadata: titles and descriptions per page, the
// canonical address, and schema.org JSON-LD. Pages show both languages on one
// URL, so titles and descriptions carry both too: Chinese first, then English.

import type { Metadata } from "next";
import { NOT_BUILDSPACE } from "./faq";
import { siteUrl } from "./site-url";

export const SITE_NAME = "BuilderSpace";

export const SITE_DESCRIPTION =
  "从 UNSW 起步的中英双语创客社：找队友，一起把项目做上线。A bilingual builders club that started at UNSW. Find teammates and ship your project together.";

/**
 * A page's openGraph replaces the layout's whole rather than merging, so
 * every page that sets one spreads this first.
 */
export const OPEN_GRAPH: NonNullable<Metadata["openGraph"]> = {
  type: "website",
  siteName: SITE_NAME,
  images: ["/og.jpg"],
  locale: "zh_CN",
  alternateLocale: ["en_AU"],
};

/** Public pages besides home, for the sitemap and /llms.txt. */
export const PUBLIC_PAGES = [
  {
    path: "/about",
    name: "关于 About",
    note: "Questions people ask about the club",
  },
  {
    path: "/events",
    name: "活动 Events",
    note: "Workshops, build nights and demo nights",
  },
  {
    path: "/projects",
    name: "项目广场 Projects",
    note: "What members are building",
  },
  {
    path: "/learn",
    name: "资源 Resources",
    note: "Workshop kits and tutorials",
  },
  {
    path: "/learn/ai-brief",
    name: "AI 早报 AI brief",
    note: "AI news with sources, in Chinese",
  },
  { path: "/people", name: "成员 People", note: "Members and the core team" },
  { path: "/join", name: "加入 Join", note: "Join free in about a minute" },
  {
    path: "/core-team",
    name: "核心成员申请 Core team",
    note: "Help run the club",
  },
];

/** Title, description, canonical address and og:url for a public page. */
export function pageMeta(
  path: string,
  { title, description }: { title?: string; description?: string } = {},
): Metadata {
  return {
    ...(title && { title }),
    ...(description && { description }),
    alternates: { canonical: path },
    openGraph: { ...OPEN_GRAPH, url: path },
  };
}

/** "中文 · English", or one of them when the two are the same. */
export function bi(zh: string, en: string | null | undefined) {
  const z = zh.trim();
  const e = en?.trim().replace(/[.。]$/, "");
  return !e || e === z ? z : `${z} · ${e}`;
}

/** Chinese then English, for descriptions; the Chinese side ends in a stop. */
export function biText(zh: string, en: string | null | undefined) {
  const z = zh.trim();
  const e = en?.trim();
  if (!e || e === z) return z;
  return `${/[。！？.!?…]$/.test(z) ? z : `${z}。`} ${e}`;
}

/** The club's own accounts elsewhere (Instagram, 小红书, LinkedIn…), for sameAs. */
const CLUB_PROFILES: string[] = [];

const ORG_ID = `${siteUrl}/#org`;
export const orgRef = { "@id": ORG_ID };

const SYDNEY = {
  "@type": "PostalAddress",
  addressLocality: "Sydney",
  addressRegion: "NSW",
  addressCountry: "AU",
};

/** The club and the site, on every page. */
export function siteLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORG_ID,
        name: SITE_NAME,
        alternateName: ["BuilderSpace UNSW", "BuilderSpace 创客社"],
        url: siteUrl,
        logo: `${siteUrl}/mark-240.png`,
        email: "hello@builderspace.dev",
        description: SITE_DESCRIPTION,
        disambiguatingDescription: `A student-run bilingual (English and Chinese) builders club in Sydney, affiliated with Arc at UNSW. ${NOT_BUILDSPACE.en}`,
        address: SYDNEY,
        location: {
          "@type": "Place",
          name: "UNSW Kensington campus",
          address: SYDNEY,
        },
        memberOf: {
          "@type": "Organization",
          name: "Arc @ UNSW",
          description: "UNSW's student organisation, which runs its clubs",
          url: "https://www.arc.unsw.edu.au",
        },
        knowsLanguage: ["zh-CN", "en"],
        ...(CLUB_PROFILES.length && { sameAs: CLUB_PROFILES }),
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: SITE_NAME,
        inLanguage: ["zh-CN", "en"],
        publisher: orgRef,
      },
    ],
  };
}

/** Home › … › this page; `path` is site-relative. */
export function breadcrumbLd(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: SITE_NAME, path: "" }, ...trail].map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: `${siteUrl}${c.path}`,
    })),
  };
}

export function eventLd(e: {
  path: string;
  name: string;
  description: string | null;
  startsAt: string;
  endsAt: string;
  location: string;
  free: boolean;
  /** getEventDetail's phase: whether and where people can still sign up. */
  phase: "open" | "closed" | "past" | "external";
  full: boolean;
  signupUrl: string | null;
}) {
  const url = `${siteUrl}${e.path}`;
  // A past event offers nothing; a closed or full one is sold out; one that
  // signs up elsewhere points the offer there.
  const offer = e.phase !== "past" && {
    "@type": "Offer",
    price: 0,
    priceCurrency: "AUD",
    url: (e.phase === "external" && e.signupUrl) || url,
    availability:
      e.phase === "closed" || (e.phase === "open" && e.full)
        ? "https://schema.org/SoldOut"
        : "https://schema.org/InStock",
  };
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: e.name,
    ...(e.description && { description: e.description }),
    url,
    image: `${siteUrl}/og.jpg`,
    startDate: e.startsAt,
    endDate: e.endsAt,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: { "@type": "Place", name: e.location, address: SYDNEY },
    organizer: {
      ...orgRef,
      "@type": "Organization",
      name: SITE_NAME,
      url: siteUrl,
    },
    inLanguage: ["zh-CN", "en"],
    ...(e.free && { isAccessibleForFree: true }),
    ...(e.free && offer && { offers: offer }),
  };
}

export function projectLd(p: {
  path: string;
  name: string;
  description: string | null;
  owner: string;
  repoUrl: string | null;
  updatedAt: string;
}) {
  return {
    "@context": "https://schema.org",
    // codeRepository is only defined on SoftwareSourceCode.
    "@type": p.repoUrl ? "SoftwareSourceCode" : "CreativeWork",
    name: p.name,
    ...(p.description && { description: p.description }),
    url: `${siteUrl}${p.path}`,
    ...(p.repoUrl && { codeRepository: p.repoUrl }),
    author: { "@type": "Person", name: p.owner },
    dateModified: p.updatedAt,
    publisher: orgRef,
  };
}

export function personLd(p: {
  path: string;
  name: string;
  description: string;
  sameAs: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: p.name,
    description: p.description,
    url: `${siteUrl}${p.path}`,
    memberOf: orgRef,
    ...(p.sameAs.length && { sameAs: p.sameAs }),
  };
}
