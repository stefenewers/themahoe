import Link from "next/link";
import { property } from "@/config/property";
import { Monogram } from "./brand/Logo";
import { container } from "./ui";
import { UnitSwitch } from "./unit/UnitSwitch";

/** Cached so pages stay prerendered (Cache Components forbids a bare `new Date()`). */
async function Year() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

export function Footer() {
  return (
    <footer className="mt-14 border-t border-line bg-surface print:hidden">
      <div className={`${container} grid gap-8 py-10 md:grid-cols-[1.4fr_1fr_1fr]`}>
        <div>
          <div className="flex items-center gap-2.5">
            <Monogram className="size-8 text-[16px]" />
            <span className="text-[17px] font-bold">{property.name}</span>
          </div>
          <p className="mt-3 text-[14px] leading-relaxed text-muted">
            {property.address.full}
            <br />
            Your digital guest guide, always up to date.
          </p>
        </div>
        <nav aria-label="Guide" className="text-[14px]">
          <p className="font-semibold">Guide</p>
          <ul className="mt-3 space-y-2 text-muted">
            <li><Link href="/info" className="hover:text-ink hover:underline">All sections</Link></li>
            <li><Link href="/photos" className="hover:text-ink hover:underline">Photo tour</Link></li>
            <li><Link href="/map" className="hover:text-ink hover:underline">Local map</Link></li>
            <li><Link href="/services" className="hover:text-ink hover:underline">Extras</Link></li>
          </ul>
        </nav>
        <nav aria-label="Tools" className="text-[14px]">
          <p className="font-semibold">Tools</p>
          <ul className="mt-3 space-y-2 text-muted">
            <li><Link href="/search" className="hover:text-ink hover:underline">Search</Link></li>
            <li><Link href="/print" prefetch={false} className="hover:text-ink hover:underline">Print or save as PDF</Link></li>
            <li><Link href="/info/before-you-leave-home/add-this-guide-to-your-phone" className="hover:text-ink hover:underline">Add to your home screen</Link></li>
          </ul>
        </nav>
      </div>
      <div className={`${container} flex flex-col gap-2 border-t border-line py-5 text-[13px] text-muted md:flex-row md:items-center md:justify-between`}>
        <span>
          © <Year /> {property.name} · Kingston, Jamaica
        </span>
        <UnitSwitch />
      </div>
    </footer>
  );
}
