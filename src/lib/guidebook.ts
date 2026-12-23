import "server-only";
import data from "@/data/guidebook.json";
import type { Category, Guidebook, Subcategory, Topic } from "@/data/types";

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

export function subcategoryHref(category: Category, sub: Subcategory) {
  return `/info/${category.slug}/${sub.slug}`;
}

/** Where tapping a category should go: straight to its only subcategory, or to the category. */
export function categoryHref(category: Category) {
  return category.subcategories.length === 1
    ? subcategoryHref(category, category.subcategories[0])
    : `/info/${category.slug}`;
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
        for (const topic of sub.topics)
          topicIndex.set(topic.id, { category, sub, topic, href: `${subcategoryHref(category, sub)}#topic-${topic.id}` });
  }
  return topicIndex;
}

export function allTopics(): TopicRef[] {
  return [...getTopicIndex().values()];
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
