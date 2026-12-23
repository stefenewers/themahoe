import Image from "next/image";
import Link from "next/link";
import { Images } from "lucide-react";
import type { PropertyPhoto } from "@/data/property-photos";

/** One slim cover photo: guests have seen the album on Airbnb; the photo tour is a tap away. */
export function HomeCover({ photo }: { photo: PropertyPhoto }) {
  return (
    <div className="relative h-[230px] w-full overflow-hidden bg-surface md:h-[300px] lg:h-[340px] lg:rounded-2xl">
      <Image src={photo.src} alt={photo.alt} fill priority sizes="(min-width: 1120px) 1040px, 100vw" className="object-cover" />
      <Link
        href="/photos"
        className="absolute bottom-10 left-4 inline-flex items-center gap-1.5 rounded-md bg-card/95 px-2.5 py-1 text-[12px] font-semibold text-ink shadow-sm lg:bottom-4"
      >
        <Images className="size-3.5" aria-hidden /> Photo tour
      </Link>
    </div>
  );
}
