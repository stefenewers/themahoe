import Link from "next/link";
import { Navigation } from "lucide-react";
import { PageTransition } from "@/components/PageTransition";
import { PageHeader } from "@/components/nav/PageHeader";
import { HeroGallery } from "@/components/home/HeroGallery";
import { StaticMap } from "@/components/home/StaticMap";
import {
  Amenities,
  BeforeYouTravel,
  ContactCard,
  Divider,
  Highlights,
  Hosts,
  SectionHeading,
  StayCard,
  WifiCard,
} from "@/components/home/Sections";
import { ApartmentShortcuts, QuickAnswers } from "@/components/home/QuickAccess";
import { CoverCard, PlaceCard, type PlaceCardData } from "@/components/guide/Cards";
import { ShareButton } from "@/components/ShareButton";
import { Footer } from "@/components/Footer";
import { btn, container } from "@/components/ui";
import { directionsUrl, property, units, type Unit } from "@/config/property";
import { heroPhotos } from "@/data/property-photos";
import { UnitOnly } from "@/components/unit/UnitOnly";
import { services } from "@/data/services";
import {
  categoryCover,
  categoryHref,
  findTopicByTitle,
  getCategories,
  getCategory,
  getLocalArea,
  toPlaceCard,
} from "@/lib/guidebook";

const unitList = Object.keys(units) as Unit[];

function featuredPlaces(): PlaceCardData[] {
  const local = getLocalArea();
  if (!local) return [];
  const order = ["local-favorites", "restaurants", "beaches-rivers", "entertainment-activities", "bars-nightlife", "healthy-eats"];
  return order
    .flatMap((slug) => {
      const sub = local.subcategories.find((s) => s.slug === slug);
      return sub ? sub.topics.filter((t) => t.photo).slice(0, 3).map((t) => toPlaceCard(local, sub, t)) : [];
    })
    .slice(0, 12);
}

export default function HomePage() {
  const categories = getCategories();
  const arrival = getCategory("arrival-information");
  const arrivalHref = arrival ? categoryHref(arrival) : "/info";
  const wifiRef = findTopicByTitle("WiFi / Internet Details");
  const welcomeRef = findTopicByTitle("Welcome");
  const emergencyRef = findTopicByTitle("Emergency Services & Nearby Facilities");
  const aboutCat = getCategory("about-the-accommodation");
  const places = featuredPlaces();

  return (
    <PageTransition>
      <PageHeader title={property.name} overlay share print />

      <div className="lg:pt-6">
        <div className="flex flex-col lg:mx-auto lg:w-full lg:max-w-[1120px] lg:px-10">
          {unitList.map((u) => (
            <UnitOnly key={u} unit={u}>
              <HeroGallery photos={heroPhotos(u)} />
            </UnitOnly>
          ))}
          {/* Title (above the mosaic on desktop, below the carousel on phones) */}
          <div className="relative z-10 -mt-6 rounded-t-[28px] bg-page px-6 pt-7 md:px-10 lg:order-first lg:mt-0 lg:rounded-none lg:px-0 lg:pb-6 lg:pt-0">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-[28px] font-bold leading-tight tracking-[-0.02em] md:text-[32px]">{property.name}</h1>
                <p className="mt-1 text-[16px] text-ink/80">
                  Entire apartment in {property.neighbourhood} · {property.building}
                </p>
              </div>
              <div className="hidden shrink-0 lg:block">
                <ShareButton variant="pill" />
              </div>
            </div>
            <p className="mt-1.5 text-[15px] text-muted">
              {unitList.map((u) => (
                <UnitOnly key={u} unit={u} inline>
                  {units[u].facts.join(" · ")}
                </UnitOnly>
              ))}
            </p>
          </div>
        </div>

        <div className={`${container} lg:mt-2 lg:grid lg:grid-cols-[1fr_380px] lg:gap-20`}>
          <div className="min-w-0">
            <Divider />
            <Hosts />

            <div className="mt-8 lg:hidden">
              <StayCard guideHref={arrivalHref} />
            </div>
            <div className="mt-8">
              <BeforeYouTravel href={welcomeRef?.href ?? arrivalHref} />
            </div>
            <div className="mt-8">{wifiRef && <WifiCard detailsHref={wifiRef.href} />}</div>

            <Divider />
            <section aria-labelledby="apartment-h">
              <SectionHeading id="apartment-h" title="In the apartment" subtitle="How everything works, one tap away" />
              <ApartmentShortcuts />
            </section>

            <Divider />
            <section aria-labelledby="faq-h">
              <SectionHeading id="faq-h" title="Quick answers" subtitle="What guests ask us most" />
              <QuickAnswers />
            </section>

            <Divider />
            <section aria-labelledby="guide-h">
              <SectionHeading id="guide-h" title="Your guide" subtitle="Everything for a smooth stay, in one place" href="/info" />
              <div className="-mx-6 md:-mx-10 lg:mx-0">
                <ul className="rail lg:grid lg:grid-cols-3 lg:gap-x-5 lg:gap-y-7 lg:overflow-visible lg:px-0">
                  {categories.slice(0, 9).map((c) => (
                    <li key={c.id} className="w-[44vw] max-w-[220px] lg:w-auto lg:max-w-none" data-hide-for={c.hiddenForSources.join(" ") || undefined}>
                      <CoverCard
                        href={categoryHref(c)}
                        title={c.title}
                        subtitle={c.subcategories.length > 1 ? `${c.subcategories.length} sections` : undefined}
                        image={categoryCover(c)}
                        aspect="aspect-square"
                        sizes="(min-width: 1024px) 220px, 44vw"
                      />
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <Divider />
            <section>
              <SectionHeading title="What this place offers" />
              <Highlights />
              <div className="mt-8">
                <Amenities href={aboutCat ? categoryHref(aboutCat) : "/info"} />
              </div>
            </section>
          </div>

          <aside className="hidden lg:block">
            <div className="sticky top-[calc(var(--header-h)+32px)] pt-10">
              <StayCard guideHref={arrivalHref} />
            </div>
          </aside>
        </div>

        <div className={container}>
          <Divider />
          <section>
            <SectionHeading title="Around Kingston" subtitle="Our favourite spots, minutes from the door" href="/map" linkLabel="Open map" />
          </section>
        </div>
        <ul className={`rail lg:mx-auto lg:max-w-[1120px] lg:px-10`}>
          {places.map((p) => (
            <li key={p.id} className="w-[68vw] max-w-[300px] lg:w-[260px]">
              <PlaceCard place={p} sizes="300px" />
            </li>
          ))}
        </ul>

        <div className={container}>
          <Divider />
          <SectionHeading title="Make it yours" subtitle="Extras to make your stay effortless" href="/services" linkLabel="See all extras" />
        </div>
        <ul className={`rail lg:mx-auto lg:max-w-[1120px] lg:px-10`}>
          {services
            .filter((s) => s.group !== "thanks")
            .map((s) => (
              <li key={s.slug} className="w-[68vw] max-w-[300px] lg:w-[260px]">
                <CoverCard href={`/services/${s.slug}`} title={s.title} subtitle={s.tagline} image={s.image} sizes="300px" />
              </li>
            ))}
        </ul>

        <div className={container}>
          <Divider />
          <section>
            <SectionHeading title="Where you'll be" subtitle={`${property.address.line1}, ${property.address.line2}`} />
            <div className="overflow-hidden rounded-2xl">
              <StaticMap lat={property.location.lat} lng={property.location.lng} className="h-[280px] md:h-[360px]" />
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <a href={directionsUrl(property.location)} target="_blank" rel="noopener noreferrer" className={btn.dark}>
                <Navigation className="size-4" /> Directions
              </a>
              <Link href="/map" className={btn.secondary}>
                Explore the area
              </Link>
            </div>
          </section>

          <Divider />
          <section>
            <SectionHeading title="Need anything?" />
            <ContactCard contactHref={emergencyRef?.href ?? "/info"} />
          </section>
        </div>
      </div>
      <Footer />
    </PageTransition>
  );
}
