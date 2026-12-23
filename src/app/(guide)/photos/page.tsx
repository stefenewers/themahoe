import type { Metadata } from "next";
import Image from "next/image";
import { PageTransition } from "@/components/PageTransition";
import { PageHeader } from "@/components/nav/PageHeader";
import { Footer } from "@/components/Footer";
import { container } from "@/components/ui";
import { property } from "@/config/property";
import { rooms } from "@/data/property-photos";

export const metadata: Metadata = { title: "Photo tour" };

export default function PhotosPage() {
  return (
    <PageTransition>
      <PageHeader title="Photo tour" backHref="/" share={`Photo tour · ${property.name}`} />
      <div className={`${container} pt-4 lg:pt-10`}>
        <h1 className="text-[28px] font-bold leading-tight tracking-[-0.02em] md:text-[34px]">Photo tour</h1>
        <p className="mt-1.5 text-[16px] text-muted">
          {property.name} · {property.facts.join(" · ")}
        </p>

        <nav aria-label="Rooms" className="-mx-6 mt-6 md:-mx-10 lg:mx-0">
          <ul className="no-scrollbar flex gap-4 overflow-x-auto px-6 pb-2 md:px-10 lg:grid lg:grid-cols-6 lg:px-0">
            {rooms.map((r) => (
              <li key={r.id} className="w-[34vw] max-w-[150px] shrink-0 lg:w-auto lg:max-w-none">
                <a href={`#room-${r.id}`} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface">
                    <Image
                      src={r.photos[0].src}
                      alt=""
                      fill
                      sizes="160px"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                  <p className="mt-2 text-[14px] font-medium">{r.title}</p>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {rooms.map((r) => (
          <section
            key={r.id}
            id={`room-${r.id}`}
            aria-labelledby={`room-h-${r.id}`}
            className="mt-12 border-t border-line pt-10 lg:grid lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-12"
          >
            <div className="mb-5 lg:sticky lg:top-[calc(var(--header-h)+32px)] lg:mb-0 lg:self-start">
              <h2 id={`room-h-${r.id}`} className="text-[22px] font-semibold">
                {r.title}
              </h2>
              <p className="mt-1 text-[15px] text-muted">{r.caption}</p>
            </div>
            <div className="columns-1 gap-2 sm:columns-2">
              {r.photos.map((p, i) => (
                <Image
                  key={p.src}
                  src={p.src}
                  alt={p.alt}
                  width={p.width}
                  height={p.height}
                  sizes="(min-width: 1120px) 380px, (min-width: 640px) 50vw, 100vw"
                  className="mb-2 w-full break-inside-avoid rounded-xl bg-surface"
                  loading={i < 2 ? "eager" : "lazy"}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
      <Footer />
    </PageTransition>
  );
}
