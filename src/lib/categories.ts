export const VIDEO_CATEGORIES = [
  "General",
  "Tech & Coding",
  "Gaming",
  "Music",
  "Education",
  "Vlogs",
  "Sports",
  "Comedy",
  "Design & Art",
  "News",
] as const;

export type VideoCategory = (typeof VIDEO_CATEGORIES)[number];

export function normalizeTags(raw: string | string[]): string[] {
  const list = Array.isArray(raw) ? raw : raw.split(",");
  const cleaned = list
    .map((t) =>
      t
        .trim()
        .toLowerCase()
        .replace(/^#+/, "")
        .replace(/[^a-z0-9-_ ]/g, ""),
    )
    .filter((t) => t.length > 0 && t.length <= 24);

  return Array.from(new Set(cleaned)).slice(0, 10);
}

export function formatViews(views: number): string {
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}M`;
  if (views >= 1_000) return `${(views / 1_000).toFixed(1)}K`;
  return views.toString();
}
