// The three images of an issue, named as the brief repo renders them:
// ai-brief-<date>-<am|pm>-1-product.png and so on, next to the issue's JSON.
// Apart from briefs.ts so the sitemap and the lists don't load the pictures.

export type BriefImage = { src: string; name: string };

// Whole modules, read when asked for: in a production build the images aren't
// ready yet while this file is first evaluated.
const pictures = import.meta.glob<{ default: { src: string } | string }>(
  "../content/briefs/*.png",
  { eager: true },
);

export const briefImages = (id: string): BriefImage[] =>
  Object.entries(pictures)
    .map(([path, { default: img }]) => ({
      name: path.split("/").pop()!,
      src: typeof img === "string" ? img : img.src,
    }))
    .filter((i) => i.name.startsWith(`ai-brief-${id}-`))
    .sort((a, b) => (a.name < b.name ? -1 : 1));
