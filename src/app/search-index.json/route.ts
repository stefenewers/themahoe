import { allTopics } from "@/lib/guidebook";
import { resolveText } from "@/lib/tokens";

export interface SearchEntry {
  id: number;
  title: string;
  sub: string;
  cat: string;
  href: string;
  text: string;
  tags: string[];
  hideFor: string[];
}

/** Prerendered at build time: the client-side search index (loaded only by /search). */
export async function GET() {
  const entries: SearchEntry[] = allTopics().map(({ category, sub, topic, href }) => ({
    id: topic.id,
    title: topic.title,
    sub: sub.title,
    cat: category.title,
    href,
    text: resolveText(topic.text),
    tags: topic.tags,
    hideFor: category.hiddenForSources,
  }));
  return Response.json(entries);
}
