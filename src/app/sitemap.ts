import type { MetadataRoute } from "next";
import { allBriefs } from "@/lib/briefs";
import { getEvents, getProjects, getTeam } from "@/lib/data";
import { allEventMaterials } from "@/lib/event-materials";
import { foundersWithProfiles } from "@/lib/founder-profiles";
import { PUBLIC_PAGES } from "@/lib/seo";
import { siteUrl } from "@/lib/site-url";

const PAGES = ["", ...PUBLIC_PAGES.map((p) => p.path)];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, events, team] = await Promise.all([
    getProjects(),
    getEvents(),
    getTeam(),
  ]);
  return [
    ...PAGES.map((p) => ({ url: `${siteUrl}${p}` })),
    ...events.map((e) => ({ url: `${siteUrl}/events/${e.slug}` })),
    ...allEventMaterials()
      .filter(([slug]) => events.some((e) => e.slug === slug))
      .map(([slug]) => ({ url: `${siteUrl}/learn/${slug}` })),
    ...allBriefs.map((b) => ({
      url: `${siteUrl}/learn/ai-brief/${b.id}`,
      lastModified: b.date,
    })),
    ...projects.map((p) => ({
      url: `${siteUrl}/projects/${p.slug}`,
      lastModified: p.updatedAt,
    })),
    // Founders with a profile page (the rest of /people has none).
    ...foundersWithProfiles(team).map((f) => ({
      url: `${siteUrl}/people/${f.slug}`,
    })),
  ];
}
