import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import type { Photo } from "@/data/types";
import type { PropertyPhoto } from "@/data/property-photos";
import { subcategoryIcons } from "../icons";
import { Morph } from "../PageTransition";

type Img = Photo | PropertyPhoto;

/** Photo-first card (Airbnb listing card): rounded image, title, subtitle. */
export function CoverCard({
  href,
  title,
  subtitle,
  image,
  fallbackIcon,
  aspect = "aspect-[4/3]",
  sizes = "(min-width: 1024px) 280px, (min-width: 768px) 33vw, 50vw",
  hideFor,
  badge,
}: {
  href: string;
  title: string;
  subtitle?: string;
  image: Img | null;
  fallbackIcon?: string;
  aspect?: string;
  sizes?: string;
  hideFor?: string[];
  badge?: string;
}) {
  return (
    <Link href={href} className="group block" data-hide-for={hideFor?.join(" ") || undefined}>
      <PhotoFrame image={image} fallbackIcon={fallbackIcon} aspect={aspect} sizes={sizes} badge={badge} />
      <div className="mt-2.5">
        <p className="text-[15px] font-semibold leading-snug">{title}</p>
        {subtitle && <p className="mt-0.5 line-clamp-2 text-[14px] leading-snug text-muted">{subtitle}</p>}
      </div>
    </Link>
  );
}

export function PhotoFrame({
  image,
  fallbackIcon,
  aspect = "aspect-[4/3]",
  sizes,
  badge,
  rounded = "rounded-2xl",
  priority = false,
}: {
  image: Img | null;
  fallbackIcon?: string;
  aspect?: string;
  sizes?: string;
  badge?: string;
  rounded?: string;
  priority?: boolean;
}) {
  const Icon = (fallbackIcon && subcategoryIcons[fallbackIcon]) || MapPin;
  return (
    <div className={`relative overflow-hidden ${rounded} bg-surface ${aspect}`}>
      {image ? (
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-brand-soft via-brand-tint to-[#dccfc6]" aria-hidden>
          <Icon className="size-10 text-brand/70" strokeWidth={1.25} />
        </div>
      )}
      {badge && (
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[12px] font-semibold shadow-sm">{badge}</span>
      )}
      {"credit" in (image ?? {}) && (image as Photo).credit && (
        <span className="absolute bottom-1.5 right-2 rounded bg-black/40 px-1.5 py-0.5 text-[10px] text-white/90">{(image as Photo).credit}</span>
      )}
    </div>
  );
}

export interface PlaceCardData {
  id: number;
  href: string;
  title: string;
  subTitle: string;
  subSlug: string;
  photo: Photo | null;
  distance?: string;
  tags: string[];
}

/** Local place card; its photo morphs into the place page hero. */
export function PlaceCard({ place, sizes }: { place: PlaceCardData; sizes?: string }) {
  return (
    <Link href={place.href} id={`topic-${place.id}`} className="group block scroll-mt-28">
      <Morph name={`place-${place.id}`}>
        <div>
          <PhotoFrame image={place.photo} fallbackIcon={place.subSlug} sizes={sizes ?? "(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"} />
        </div>
      </Morph>
      <div className="mt-2.5">
        <p className="text-[15px] font-semibold leading-snug">{place.title}</p>
        <p className="mt-0.5 line-clamp-1 text-[14px] text-muted">
          {place.distance ? shortDistance(place.distance) : place.subTitle}
        </p>
      </div>
    </Link>
  );
}

/** "Approximately 3 minutes by car" → "3 min by car". */
export function shortDistance(d: string) {
  return d
    .replace(/^approximately\s+/i, "")
    .replace(/\bminutes?\b/gi, "min")
    .replace(/\s*\(.*?\)\s*/g, " ")
    .replace(/\.$/, "")
    .trim();
}
