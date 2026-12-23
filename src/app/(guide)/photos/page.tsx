import type { Metadata } from "next";
import { PageTransition } from "@/components/PageTransition";
import { PageHeader } from "@/components/nav/PageHeader";
import { Crumbs } from "@/components/nav/Crumbs";
import { PhotoTour } from "@/components/photos/PhotoTour";
import { UnitOnly } from "@/components/unit/UnitOnly";
import { Footer } from "@/components/Footer";
import { container } from "@/components/ui";
import { property, units, type Unit } from "@/config/property";
import { rooms } from "@/data/property-photos";

export const metadata: Metadata = { title: "Photo tour" };

export default function PhotosPage() {
  return (
    <PageTransition>
      <PageHeader title="Photo tour" backHref="/" share={`Photo tour · ${property.name}`} />
      <div className={`${container} pt-4 lg:pt-10`}>
        <Crumbs trail={[{ href: "/", label: "Home" }]} />
        <h1 className="text-[28px] font-bold leading-tight tracking-[-0.02em] md:text-[34px]">Photo tour</h1>
        {(Object.keys(units) as Unit[]).map((u) => (
          <UnitOnly key={u} unit={u}>
            <p className="mt-1.5 text-[16px] text-muted">
              {property.name} · {units[u].facts.join(" · ")}
            </p>
            <PhotoTour rooms={rooms(u)} idPrefix={`${u}-room`} />
          </UnitOnly>
        ))}
      </div>
      <Footer />
    </PageTransition>
  );
}
