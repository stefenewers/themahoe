import "server-only";
import data from "@/data/guidebook.json";
import type { Category, Guidebook, Photo, Subcategory, Topic } from "@/data/types";
import { categoryCovers, type PropertyPhoto } from "@/data/property-photos";

/**
 * Data layer for the guidebook. Phase 1 reads the generated JSON; a later
 * phase can swap this module for a CMS/DB without touching components.
 */
const guidebook = data as unknown as Guidebook;

export function getGuidebook(): Guidebook {
  return guidebook;
}

export function getCategories(): Category[] {
  return guidebook.categories;
}

export function getCategory(slug: string): Category | undefined {
  return guidebook.categories.find((c) => c.slug === slug);
}

export function getSubcategory(catSlug: string, subSlug: string): { category: Category; sub: Subcategory } | undefined {
  const category = getCategory(catSlug);
  const sub = category?.subcategories.find((s) => s.slug === subSlug);
  return category && sub ? { category, sub } : undefined;
}

/** The Local Area Guide: its topics are places with their own detail pages. */
export const isPlaceCategory = (category: Category) => category.icon === "pin";

export function getLocalArea(): Category | undefined {
  return guidebook.categories.find(isPlaceCategory);
}

export function subcategoryHref(category: Category, sub: Subcategory) {
  return `/info/${category.slug}/${sub.slug}`;
}

export function categoryHref(category: Category) {
  return category.subcategories.length === 1 ? subcategoryHref(category, category.subcategories[0]) : `/info/${category.slug}`;
}

export function topicHref(category: Category, sub: Subcategory, topic: Topic) {
  return isPlaceCategory(category)
    ? `${subcategoryHref(category, sub)}/${topic.slug}`
    : `${subcategoryHref(category, sub)}#topic-${topic.id}`;
}

export function getPlace(catSlug: string, subSlug: string, topicSlug: string) {
  const found = getSubcategory(catSlug, subSlug);
  const topic = found?.sub.topics.find((t) => t.slug === topicSlug);
  return found && topic ? { ...found, topic } : undefined;
}

export interface TopicRef {
  category: Category;
  sub: Subcategory;
  topic: Topic;
  href: string;
}

let topicIndex: Map<number, TopicRef> | null = null;
export function getTopicIndex(): Map<number, TopicRef> {
  if (!topicIndex) {
    topicIndex = new Map();
    for (const category of guidebook.categories)
      for (const sub of category.subcategories)
        for (const topic of sub.topics) topicIndex.set(topic.id, { category, sub, topic, href: topicHref(category, sub, topic) });
  }
  return topicIndex;
}

export function allTopics(): TopicRef[] {
  return [...getTopicIndex().values()];
}

export function findTopicByTitle(title: string): TopicRef | undefined {
  return allTopics().find((r) => r.topic.title === title);
}

/** Cover image for a category card. */
export function categoryCover(category: Category): Photo | PropertyPhoto | null {
  return categoryCovers[category.slug] ?? category.subcategories.flatMap((s) => s.topics).find((t) => t.photo)?.photo ?? null;
}

/** Cover image for a subcategory card: first topic photo. */
export function subcategoryCover(sub: Subcategory): Photo | null {
  return sub.topics.find((t) => t.photo)?.photo ?? null;
}

/** Short "Location" / "Distance" facts parsed from a place description. */
export function placeFacts(topic: Topic): { location?: string; distance?: string } {
  const pick = (label: RegExp) =>
    topic.text
      .split("\n")
      .find((l) => label.test(l))
      ?.replace(label, "")
      .replace(/^[:\s–-]+/, "")
      .trim();
  return {
    location: pick(/^(location|address)\s*:?/i),
    distance: pick(/^distance from the apartment\s*:?/i),
  };
}

/** Plain-text excerpt without the location/distance lines. */
export function excerpt(text: string, max = 160) {
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !/^(location|distance from the apartment|address)\b/i.test(l) && l !== "---");
  const body = lines.slice(lines[0]?.length < 60 ? 1 : 0).join(" ");
  return body.length > max ? `${body.slice(0, max).replace(/\s+\S*$/, "")}…` : body;
}

/** Lightweight navigation tree for client components (no HTML bodies). */
export interface NavCategory {
  id: number;
  slug: string;
  title: string;
  icon: Category["icon"];
  href: string;
  hiddenForSources: string[];
  subcategories: { id: number; slug: string; title: string; href: string }[];
}

export function getNavTree(): NavCategory[] {
  return guidebook.categories.map((c) => ({
    id: c.id,
    slug: c.slug,
    title: c.title,
    icon: c.icon,
    href: categoryHref(c),
    hiddenForSources: c.hiddenForSources,
    subcategories: c.subcategories.map((s) => ({ id: s.id, slug: s.slug, title: s.title, href: subcategoryHref(c, s) })),
  }));
}

/** Content links that point at a place (`…/sub#topic-123`) go to that place's own page instead. */
export function rewritePlaceLinks(html: string) {
  return html.replace(/href="\/info\/[^"#]+#topic-(\d+)"/g, (match, id: string) => {
    const ref = getTopicIndex().get(Number(id));
    return ref && isPlaceCategory(ref.category) ? `href="${ref.href}"` : match;
  });
}

export function toPlaceCard(category: Category, sub: Subcategory, topic: Topic) {
  return {
    id: topic.id,
    href: topicHref(category, sub, topic),
    title: topic.title,
    subTitle: sub.title,
    subSlug: sub.slug,
    photo: topic.photo,
    distance: placeFacts(topic).distance,
    tags: topic.tags,
  };
}

/** The subcategory after this one in reading order (stays within the guide, skips the Local Area). */
export function nextSubcategory(category: Category, sub: Subcategory): { category: Category; sub: Subcategory } | null {
  const order = guidebook.categories
    .filter((c) => !isPlaceCategory(c) || c.id === category.id)
    .flatMap((c) => c.subcategories.map((s) => ({ category: c, sub: s })));
  const i = order.findIndex((x) => x.sub.id === sub.id);
  return i >= 0 && i + 1 < order.length ? order[i + 1] : null;
}

/** Place body without the "Location / Distance" paragraph(s) already shown as facts. */
export function stripPlaceFacts(html: string) {
  let n = 0;
  return html.replace(/<p>\s*(?:<strong>)?\s*(?:Location|Address|Distance from the apartment)\s*:?[\s\S]*?<\/p>\s*/gi, (m) =>
    n++ < 2 ? "" : m,
  );
}

/** Topics written for one unit only (shown just to those guests). */
export function topicUnit(topic: Topic): "1br" | "2br" | null {
  return /booked the one-bedroom/i.test(topic.title) ? "1br" : null;
}

/** Href of a topic by exact title; fails the build if the title no longer exists. */
export function topicHrefByTitle(title: string): string {
  const ref = findTopicByTitle(title);
  if (!ref) throw new Error(`Guide topic not found: "${title}" (see src/config/home.ts)`);
  return ref.href;
}

export interface Faq {
  n: number;
  /** Set when the question only applies to one listing (`<p data-only-unit="2br">` in the FAQ). */
  unit: "1br" | "2br" | null;
  question: string;
  /** Answer HTML, tokens not yet resolved. */
  answer: string;
}

/** The numbered questions of an FAQ topic ("<p><strong>N. Question?</strong><br>Answer</p>"). */
export function getFaqs(title: string): { href: string; faqs: Faq[] } {
  const ref = findTopicByTitle(title);
  if (!ref) throw new Error(`FAQ topic not found: "${title}"`);
  const faqs = [
    ...(ref.topic.html ?? "").matchAll(
      /<p(?: data-only-unit="(1br|2br)")?><strong>([^<]+)<\/strong><br\s*\/?>([\s\S]*?)<\/p>/g,
    ),
  ].map((m, i) => ({
    n: i + 1,
    unit: (m[1] as Faq["unit"]) ?? null,
    question: m[2].trim(),
    answer: m[3].trim(),
  }));
  return { href: ref.href, faqs };
}
