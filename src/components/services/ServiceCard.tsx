import Link from "next/link";
import { commerce } from "@/config/commerce";
import { fromPrice } from "@/lib/commerce/checkout";
import { formatPrice, type Service } from "@/lib/commerce/types";
import { PhotoFrame } from "../guide/Cards";

export function ServiceCard({ service, sizes }: { service: Service; sizes?: string }) {
  const from = fromPrice(service.options);
  const allPriced = service.options.every((o) => o.priceCents != null);
  return (
    <Link href={`/services/${service.slug}`} className="group block">
      <PhotoFrame
        image={service.image}
        sizes={sizes ?? "(min-width: 1024px) 340px, (min-width: 640px) 45vw, 80vw"}
        badge={service.payment.airbnb === "request-only" ? "Request" : undefined}
      />
      <div className="mt-2.5">
        <p className="text-[15px] font-semibold leading-snug">{service.title}</p>
        <p className="mt-0.5 line-clamp-1 text-[14px] text-muted">{service.tagline}</p>
        <p className="mt-1 text-[15px]">
          {!commerce.livePayments ? (
            <span className="text-muted">{commerce.comingSoonLabel}</span>
          ) : from == null ? (
            <span className="font-semibold">On request</span>
          ) : (
            <>
              {!allPriced || service.options.length > 1 ? "From " : ""}
              <span className="font-semibold">{formatPrice(from, commerce.currency)}</span>
            </>
          )}
        </p>
      </div>
    </Link>
  );
}
