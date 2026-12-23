import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Info } from "lucide-react";
import { PageTransition } from "@/components/PageTransition";
import { PageHeader } from "@/components/nav/PageHeader";
import { PhotoFrame } from "@/components/guide/Cards";
import { Divider } from "@/components/home/Sections";
import { Footer } from "@/components/Footer";
import { Configurator } from "@/components/services/Configurator";
import { ServiceCard } from "@/components/services/ServiceCard";
import { container } from "@/components/ui";
import { getService, services } from "@/data/services";
import { toCatalogItem } from "@/lib/commerce/checkout";
import { resolveText } from "@/lib/tokens";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const s = getService(slug);
  return { title: s?.title ?? "Extras", description: s?.tagline };
}

const notePlaceholders: Record<string, string> = {
  "grocery-prestock": "Allergies, brands you love, anything to skip…",
  "airport-transfer": "Flight number, arrival time and number of bags",
  "early-check-in": "Your flight times and the time you'd like",
  housekeeping: "Preferred time of day",
  "private-chef": "Number of guests, dietary needs, the occasion",
  celebrations: "Which vendor you booked, and the setup time",
  rooftop: "What you have in mind and for how many people",
  "thank-the-team": "A message for the team",
};

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();
  const others = services.filter((s) => s.slug !== service.slug && s.group === service.group).slice(0, 3);

  return (
    <PageTransition>
      <PageHeader backHref="/services" share={service.title} overlay />

      <div className="lg:mx-auto lg:max-w-[1120px] lg:px-10 lg:pt-8">
        <nav aria-label="Breadcrumb" className="mb-4 hidden text-[14px] text-muted lg:block">
          <Link href="/services" className="hover:text-ink hover:underline">
            Extras
          </Link>
        </nav>
        <PhotoFrame
          image={service.image}
          aspect="aspect-[4/3] md:aspect-[16/9] lg:aspect-[21/9]"
          rounded="lg:rounded-3xl"
          sizes="(min-width: 1120px) 1040px, 100vw"
          priority
        />
      </div>

      <div className={`${container} relative z-10 -mt-6 rounded-t-[28px] bg-white pt-7 lg:mt-0 lg:rounded-none lg:pt-8`}>
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-16">
          <div className="min-w-0">
            <h1 className="text-[28px] font-bold leading-tight tracking-[-0.02em] md:text-[34px]">{service.title}</h1>
            <p className="mt-1.5 text-[16px] text-muted">{service.tagline}</p>
            <Divider />
            <div className="space-y-4 text-[16px] leading-relaxed">
              {service.description.map((p) => (
                <p key={p}>{resolveText(p)}</p>
              ))}
            </div>

            {service.notes.length > 0 && (
              <>
                <Divider />
                <h2 className="text-[20px] font-semibold">Good to know</h2>
                <ul className="mt-4 space-y-3">
                  {service.notes.map((n) => (
                    <li key={n} className="flex gap-3 text-[15px]">
                      <Info className="mt-0.5 size-5 shrink-0 text-muted" strokeWidth={1.5} aria-hidden />
                      {resolveText(n)}
                    </li>
                  ))}
                </ul>
              </>
            )}

            {service.partners && service.partners.length > 0 && (
              <>
                <Divider />
                <h2 className="text-[20px] font-semibold">Local partners</h2>
                <p className="mt-1 text-[14px] text-muted">Booked directly with them. Listed for your convenience.</p>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {service.partners.map((p) => (
                    <li key={p.name} className="rounded-2xl border border-line p-5">
                      <p className="text-[16px] font-semibold">{p.name}</p>
                      <p className="mt-0.5 text-[14px] text-muted">{p.what}</p>
                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
                        {p.links.map((l) => (
                          <a
                            key={l.href}
                            href={l.href}
                            {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                            className="text-[14px] font-semibold underline underline-offset-4"
                          >
                            {l.label}
                          </a>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <div className="mt-10 lg:hidden" />
          </div>

          <aside className="mt-8 lg:mt-0">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+32px)]">
              <Configurator
                item={toCatalogItem(service)}
                catalog={services.map(toCatalogItem)}
                needsDate={service.needsDate}
                notePlaceholder={notePlaceholders[service.slug] ?? "Anything we should know?"}
              />
            </div>
          </aside>
        </div>

        {others.length > 0 && (
          <>
            <Divider />
            <h2 className="mb-5 text-[22px] font-semibold">You might also like</h2>
            <ul className="rail -mx-6 md:-mx-10 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0">
              {others.map((s) => (
                <li key={s.slug} className="w-[72vw] max-w-[300px] lg:w-auto lg:max-w-none">
                  <ServiceCard service={s} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <Footer />
    </PageTransition>
  );
}
