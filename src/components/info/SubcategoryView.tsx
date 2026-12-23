import "server-only";
import { directionsUrl } from "@/config/property";
import type { Category, Subcategory } from "@/data/types";
import { resolveHtml } from "@/lib/tokens";
import { ShareButton } from "../ShareButton";
import { BackLink } from "../AppHeader";
import { CollapseExpandButtons, TopicStateProvider } from "../topics/TopicState";
import { TopicCard, type TopicCardData } from "../topics/TopicCard";
import { headerBtn } from "../ui";
import { property } from "@/config/property";

function toCardData(category: Category, sub: Subcategory): TopicCardData[] {
  const isLocalArea = category.icon === "pin";
  return sub.topics.map((t) => ({
    id: t.id,
    title: t.title,
    html: resolveHtml(t.html),
    photo: t.photo,
    fallbackIcon: isLocalArea && !t.photo ? sub.slug : null,
    dynamic: t.dynamic,
    place: t.place
      ? {
          mapHref: `/map?pin=${t.id}`,
          directionsHref: directionsUrl({ lat: t.place.lat, lng: t.place.lng, placeId: t.place.placeId }),
          tripadvisor: t.place.tripadvisor,
        }
      : null,
  }));
}

/**
 * One subcategory: header bar (back arrow on mobile) + stacked topic cards.
 * Used by /info/[category]/[sub] and as the desktop right pane elsewhere.
 */
export function SubcategoryView({ category, sub, showBack = true }: { category: Category; sub: Subcategory; showBack?: boolean }) {
  const topics = toCardData(category, sub);
  const backHref = category.subcategories.length > 1 ? `/info/${category.slug}` : "/info";
  const hideFor = category.hiddenForSources.join(" ") || undefined;

  return (
    <TopicStateProvider ids={topics.map((t) => t.id)}>
      <header className="sticky top-0 z-30 flex h-[var(--header-h)] items-center gap-1 bg-mocha pl-4 pr-2 text-white desk:h-[70px] desk:pl-4 print:hidden">
        {showBack && (
          <span className="desk:hidden">
            <BackLink href={backHref} />
          </span>
        )}
        <h1 className="min-w-0 flex-1 truncate text-[18px] font-bold desk:text-[20px]">{sub.title}</h1>
        <div className="flex shrink-0 items-center">
          <ShareButton className={headerBtn} title={sub.title} />
          <CollapseExpandButtons />
        </div>
      </header>

      <div className="mx-auto flex max-w-[750px] flex-col gap-3 p-3 md:gap-4 md:p-4 desk:max-w-none desk:p-[15px]" data-hide-for={hideFor}>
        {topics.map((t, i) => (
          <TopicCard key={t.id} topic={t} priority={i === 0} />
        ))}
      </div>

      {hideFor && (
        <div className="m-3 rounded-card bg-white p-5 shadow-card md:m-4" data-show-for={hideFor}>
          <p className="text-[15px]">This section isn&rsquo;t available for your booking. Head back to the {property.name} guide to keep exploring.</p>
        </div>
      )}
    </TopicStateProvider>
  );
}
