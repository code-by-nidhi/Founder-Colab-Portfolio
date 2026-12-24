import type { BrandSection } from "@/lib/brands";

/** The first sentence of an episode, used as its teaser. A list-only episode lists its headings. */
export function teaser(section: BrandSection) {
  const text = section.text?.[0];
  if (text) return text.split(/(?<=[.!?])\s/)[0];
  return (section.items ?? []).map((it) => it.label).join(" · ");
}

/** Reading time in minutes, shown where a streaming service shows an episode's runtime. */
export function readingMinutes(section: BrandSection) {
  const words = [...(section.text ?? []), ...(section.items ?? []).map((it) => `${it.label} ${it.text}`)]
    .join(" ")
    .split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}
