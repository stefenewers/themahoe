import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Car, MapPin, Navigation } from "lucide-react";
import { Morph, PageTransition } from "@/components/PageTransition";
import { PageHeader } from "@/components/nav/PageHeader";
import { PhotoFrame, PlaceCard, shortDistance } from "@/components/guide/Cards";
import { PlaceActions } from "@/components/guide/PlaceActions";
import { TopicBody } from "@/components/guide/TopicBody";
import { Divider } from "@/components/home/Sections";
import { Footer } from "@/components/Footer";
import { btn, container } from "@/components/ui";
import { directionsUrl, property } from "@/config/property";
import {
  categoryHref,
  getLocalArea,
  getPlace,
  isPlaceCategory,
  placeFacts,
  rewritePlaceLinks,
  stripPlaceFacts,
  subcategoryHref,
  toPlaceCard,
} from "@/lib/guidebook";
import { resolveHtml } from "@/lib/tokens";

export function generateStaticParams() {
  const local = getLocalArea();
  if (!local) return [];
  return local.subcategories.flatMap((s) => s.topics.map((t) => ({ category: local.slug, sub: s.slug, topic: t.slug })));
}

export async function generateMetadata({ params }: PageProps<"/info/[category]/[sub]/[topic]">): Promise<Metadata> {
  const { category, sub, topic } = await params;
  const found = getPlace(category, sub, topic);
  return {
    title: found ? found.topic.title : "Place",
    openGraph: found?.topic.photo ? { images: [{ url: found.topic.photo.src }] } : undefined,
  };
}

export default async function PlacePage({ params }: PageProps<"/info/[category]/[sub]/[topic]">) {
  const { category: c, sub: s, topic: t } = await params;
  const found = getPlace(c, s, t);
  // Only places have their own pages; other topics live at `section#topic-id`.
  if (!found || !isPlaceCategory(found.category)) notFound();
  const { category, sub, topic } = found;

  const facts = placeFacts(topic);
  const more = sub.topics.filter((x) => x.id !== topic.id).slice(0, 6);

  return (
    <PageTransition>
      <PageHeader backHref={subcategoryHref(category, sub)} share={topic.title} overlay />

      <div className="lg:mx-auto lg:max-w-[1120px] lg:px-10 lg:pt-8">
        <nav aria-label="Breadcrumb" className="mb-4 hidden text-[14px] text-muted lg:block">
          <Link href={categoryHref(category)} className="hover:text-ink hover:underline">
            {category.title}
          </Link>
          <span className="mx-2" aria-hidden>
            ›
          </span>
          <Link href={subcategoryHref(category, sub)} className="hover:text-ink hover:underline">
            {sub.title}
          </Link>
        </nav>
        <Morph name={`place-${topic.id}`}>
          <div>
            <PhotoFrame
              image={topic.photo}
              fallbackIcon={sub.slug}
              aspect="aspect-[4/3] md:aspect-[16/9] lg:aspect-[21/9]"
              rounded="lg:rounded-3xl"
              sizes="(min-width: 1120px) 1040px, 100vw"
              priority
            />
          </div>
        </Morph>
      </div>

      <div className={`${container} relative z-10 -mt-6 rounded-t-[28px] bg-white pt-7 lg:mt-0 lg:rounded-none lg:pt-8`}>
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-16">
          <div className="min-w-0">
            <h1 className="text-[28px] font-bold leading-tight tracking-[-0.02em] md:text-[34px]">{topic.title}</h1>
            <p className="mt-1.5 text-[16px] text-muted">
              {sub.title}
              {facts.distance && <> · {shortDistance(facts.distance)}</>}
            </p>

            {(facts.location || facts.distance) && (
              <>
                <Divider />
                <ul className="space-y-5">
                  {facts.location && (
                    <li className="flex gap-4">
                      <MapPin className="mt-0.5 size-6 shrink-0" strokeWidth={1.5} aria-hidden />
                      <span>
                        <span className="block text-[16px] font-semibold">Where it is</span>
                        <span className="text-[15px] text-muted">{facts.location}</span>
                      </span>
                    </li>
                  )}
                  {facts.distance && (
                    <li className="flex gap-4">
                      <Car className="mt-0.5 size-6 shrink-0" strokeWidth={1.5} aria-hidden />
                      <span>
                        <span className="block text-[16px] font-semibold">From {property.building}</span>
                        <span className="text-[15px] text-muted">{facts.distance}</span>
                      </span>
                    </li>
                  )}
                </ul>
              </>
            )}

            <Divider />
            <h2 className="sr-only">About {topic.title}</h2>
            <TopicBody html={rewritePlaceLinks(resolveHtml(facts.location || facts.distance ? stripPlaceFacts(topic.html) : topic.html))} />

            {topic.place && (
              <div className="mt-8 lg:hidden">
                <PlaceActions topicId={topic.id} place={topic.place} />
              </div>
            )}
          </div>

          {topic.place && (
            <aside className="hidden lg:block">
              <div className="sticky top-[calc(var(--header-h)+32px)] rounded-2xl border border-line p-6 shadow-float">
                <p className="text-[20px] font-semibold leading-snug">{topic.title}</p>
                {facts.distance && <p className="mt-1 text-[15px] text-muted">{shortDistance(facts.distance)} from your stay</p>}
                <div className="mt-5">
                  <PlaceActions topicId={topic.id} place={topic.place} stacked />
                </div>
              </div>
            </aside>
          )}
        </div>

        {more.length > 0 && (
          <>
            <Divider />
            <section aria-labelledby="more-h">
              <div className="mb-5 flex items-end justify-between gap-4">
                <h2 id="more-h" className="text-[22px] font-semibold leading-tight">
                  More {sub.title.toLowerCase()}
                </h2>
                <Link href={subcategoryHref(category, sub)} className="shrink-0 text-[14px] font-semibold underline underline-offset-4">
                  Show all
                </Link>
              </div>
              <ul className="rail -mx-6 md:-mx-10 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0">
                {more.map((x) => (
                  <li key={x.id} className="w-[72vw] max-w-[300px] lg:w-auto lg:max-w-none">
                    <PlaceCard place={toPlaceCard(category, sub, x)} sizes="(min-width: 1024px) 340px, 72vw" />
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </div>

      <Footer />

      {/* Phones: sticky action bar, like a listing's reserve bar */}
      {topic.place && (
        <div className="fixed inset-x-0 bottom-[var(--tabbar-total)] z-40 border-t border-line bg-white/95 px-6 py-3 backdrop-blur lg:hidden print:hidden">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="truncate text-[15px] font-semibold">{topic.title}</p>
              {facts.distance && <p className="truncate text-[13px] text-muted">{shortDistance(facts.distance)}</p>}
            </div>
            <a
              href={directionsUrl({ lat: topic.place.lat, lng: topic.place.lng, placeId: topic.place.placeId })}
              target="_blank"
              rel="noopener noreferrer"
              className={`${btn.primary} shrink-0 py-3`}
            >
              <Navigation className="size-[18px]" aria-hidden /> Directions
            </a>
          </div>
        </div>
      )}
      {topic.place && <div className="h-[72px] lg:hidden" aria-hidden />}
    </PageTransition>
  );
}
