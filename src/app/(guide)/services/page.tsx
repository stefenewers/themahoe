import type { Metadata } from "next";
import { PageTransition } from "@/components/PageTransition";
import { PageHeader } from "@/components/nav/PageHeader";
import { Divider, SectionHeading } from "@/components/home/Sections";
import { Footer } from "@/components/Footer";
import { CartBar } from "@/components/services/CartBar";
import { PaymentPromise } from "@/components/services/PaymentPromise";
import { ServiceCard } from "@/components/services/ServiceCard";
import { container } from "@/components/ui";
import { commerce } from "@/config/commerce";
import { serviceGroups, services } from "@/data/services";
import { toCatalogItem } from "@/lib/commerce/checkout";

export const metadata: Metadata = { title: "Extras" };

export default function ServicesPage() {
  return (
    <PageTransition>
      <PageHeader title="Extras" share="Extras at The Mahoe" />
      <div className={`${container} pt-4 lg:pt-10`}>
        <h1 className="text-[30px] font-bold leading-tight tracking-[-0.02em] md:text-[36px]">Make your stay yours</h1>
        <p className="mt-2 max-w-[600px] text-[16px] text-muted">
          A stocked fridge, a ride from the airport, a little extra time. Add what you&rsquo;d like and we&rsquo;ll take care of the rest.
        </p>
        {!commerce.livePayments && (
          <p className="mt-4 inline-flex rounded-full bg-brand-soft px-3.5 py-1.5 text-[13px] font-semibold text-brand-deep">
            Online requests are coming soon. For now, message us and we&rsquo;ll arrange any of these for you.
          </p>
        )}

        <div className="mt-8">
          <PaymentPromise />
        </div>

        {serviceGroups.map((g) => {
          const list = services.filter((s) => s.group === g.id);
          if (!list.length) return null;
          return (
            <section key={g.id} aria-labelledby={`g-${g.id}`}>
              <Divider />
              <SectionHeading title={g.title} subtitle={g.subtitle} />
              <ul className="rail -mx-6 md:-mx-10 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-x-6 lg:gap-y-8 lg:overflow-visible lg:px-0">
                {list.map((s) => (
                  <li key={s.slug} className="w-[78vw] max-w-[320px] lg:w-auto lg:max-w-none">
                    <ServiceCard service={s} />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      <Footer />
      <CartBar catalog={services.map(toCatalogItem)} />
    </PageTransition>
  );
}
