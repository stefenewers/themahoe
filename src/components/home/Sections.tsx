import "server-only";
import Image from "next/image";
import Link from "next/link";
import {
  AirVent,
  ArrowRight,
  Car,
  ChevronRight,
  Coffee,
  Dumbbell,
  KeyRound,
  Lock,
  MessageCircle,
  Mountain,
  Navigation,
  Phone,
  ShieldCheck,
  Tv,
  Utensils,
  WashingMachine,
  Waves,
  Wifi,
  type LucideIcon,
} from "lucide-react";
import { directionsUrl, property } from "@/config/property";
import { wifiCredentials, wifiGated } from "@/lib/tokens";
import { amenityTopics } from "@/config/home";
import { topicHrefByTitle } from "@/lib/guidebook";
import { CopyButton } from "../CopyButton";
import { btn, card, sectionTitle } from "../ui";

export function SectionHeading({
  id,
  title,
  subtitle,
  href,
  linkLabel = "Show all",
}: {
  id?: string;
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h2 id={id} className={sectionTitle}>
          {title}
        </h2>
        {subtitle && <p className="mt-1 text-[15px] text-muted">{subtitle}</p>}
      </div>
      {href && (
        <Link href={href} className="inline-flex shrink-0 items-center gap-1 text-[14px] font-semibold underline underline-offset-4">
          {linkLabel}
        </Link>
      )}
    </div>
  );
}

export const Divider = () => <hr className="my-8 border-line md:my-10" />;

export function Hosts() {
  const names = property.hosts.map((h) => h.name).join(" & ");
  return (
    <div className="flex items-center gap-4">
      <div className="flex shrink-0 -space-x-3.5">
        {property.hosts.map((h, i) => (
          <Image
            key={h.name}
            src={h.photo}
            alt={h.name}
            width={56}
            height={56}
            className={`size-14 rounded-full object-cover ring-[3px] ring-page ${i ? "" : "relative z-10"}`}
          />
        ))}
      </div>
      <div>
        <p className="text-[16px] font-semibold">Hosted by {names}</p>
        <p className="text-[14px] text-muted">Your co-hosts · Message us anytime in the Airbnb app</p>
      </div>
    </div>
  );
}

const highlights: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: KeyRound, title: "Self check-in with a door code", text: property.doorCodeNote },
  {
    icon: ShieldCheck,
    title: "Secure, gated residence",
    text: "Every guest checks in with security, who confirm the names you send us before you arrive.",
  },
  { icon: Mountain, title: "Rooftop pool with mountain views", text: "Shared pool, gym and walking trail facing the Blue Mountains." },
];

export function Highlights() {
  return (
    <ul className="space-y-6">
      {highlights.map(({ icon: Icon, title, text }) => (
        <li key={title} className="flex gap-5">
          <Icon className="mt-0.5 size-7 shrink-0" strokeWidth={1.4} aria-hidden />
          <div>
            <p className="text-[16px] font-semibold">{title}</p>
            <p className="mt-0.5 text-[14px] leading-relaxed text-muted">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function BeforeYouTravel({ href }: { href: string }) {
  return (
    <div className="rounded-2xl bg-brand-soft p-5 md:p-6">
      <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-brand-dark">Before you travel</p>
      <p className="mt-2 text-[17px] font-semibold leading-snug">Send us the full name of every guest.</p>
      <p className="mt-1.5 text-[15px] leading-relaxed text-ink/80">
        The Onyx is a high-security building. Security can only admit guests and visitors whose names (as shown on their ID) we&rsquo;ve
        registered in advance. Reply in the Airbnb app before you arrive.
      </p>
      <Link href={href} className="mt-3 inline-flex items-center gap-1 text-[14px] font-semibold underline underline-offset-4">
        Read the arrival details <ChevronRight className="size-4" />
      </Link>
    </div>
  );
}

/** Check-in / check-out "trip card". */
export function StayCard({ guideHref, compact = false }: { guideHref: string; compact?: boolean }) {
  return (
    <div className={`${card} p-6 shadow-float`}>
      <p className="text-[22px] font-semibold tracking-[-0.01em]">Your stay</p>
      <div className="mt-4 grid grid-cols-2 overflow-hidden rounded-xl border border-line-strong">
        <div className="border-r border-line-strong p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em]">Check-in</p>
          <p className="mt-1 whitespace-nowrap text-[16px] font-medium">From {property.checkinTime}</p>
        </div>
        <div className="p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em]">Checkout</p>
          <p className="mt-1 whitespace-nowrap text-[16px] font-medium">By {property.checkoutTime}</p>
        </div>
        <div className="col-span-2 flex items-start gap-3 border-t border-line-strong p-3.5">
          <Lock className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p className="text-[14px] leading-snug text-ink/80">{property.doorCodeNote}</p>
        </div>
      </div>
      <a
        href={directionsUrl(property.location)}
        target="_blank"
        rel="noopener noreferrer"
        className={`${btn.primary} mt-4 w-full`}
      >
        <Navigation className="size-4" /> Get directions
      </a>
      {!compact && (
        <Link href={guideHref} className={`${btn.secondary} mt-3 w-full`}>
          Arrival guide
        </Link>
      )}
      <p className="mt-4 text-center text-[13px] text-muted">
        {property.address.line1} · Unit 501 · {property.parkingSpace}
      </p>
    </div>
  );
}

/** Wi-Fi details with tap-to-copy (credentials resolved server-side from env). */
export function WifiCard({ detailsHref }: { detailsHref?: string }) {
  const { ssid, password } = wifiCredentials();
  const gated = wifiGated();
  return (
    <div id="wifi" className={`${card} scroll-mt-24 p-5 md:p-6`}>
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-full bg-brand-soft text-brand-dark">
          <Wifi className="size-5" strokeWidth={2} aria-hidden />
        </span>
        <div>
          <p className="text-[17px] font-semibold">Wi-Fi</p>
          <p className="text-[13px] text-muted">High-speed, with Starlink backup</p>
        </div>
      </div>
      <dl className="mt-5 space-y-3">
        <div className="flex items-center justify-between gap-3 rounded-xl bg-surface px-4 py-3">
          <div className="min-w-0">
            <dt className="text-[12px] font-semibold uppercase tracking-[0.06em] text-muted">Network</dt>
            <dd className="truncate text-[16px] font-semibold">{ssid} 5G</dd>
          </div>
          <CopyButton value={`${ssid} 5G`} />
        </div>
        <div className="flex items-center justify-between gap-3 rounded-xl bg-surface px-4 py-3">
          <div className="min-w-0">
            <dt className="text-[12px] font-semibold uppercase tracking-[0.06em] text-muted">Password</dt>
            <dd className="truncate text-[16px] font-semibold">
              {gated || !password ? <span className="font-medium text-muted">Shared in your check-in message</span> : password}
            </dd>
          </div>
          {!gated && password && <CopyButton value={password} />}
        </div>
      </dl>
      {detailsHref && (
        <Link href={detailsHref} className="mt-4 inline-flex items-center gap-1 text-[14px] font-semibold underline underline-offset-4">
          All networks & troubleshooting <ChevronRight className="size-4" />
        </Link>
      )}
    </div>
  );
}

const amenities: { icon: LucideIcon; label: string }[] = [
  { icon: Waves, label: "Rooftop pool (shared)" },
  { icon: Dumbbell, label: "Gym & walking trail" },
  { icon: Wifi, label: "Fast Wi-Fi + Starlink backup" },
  { icon: AirVent, label: "Air conditioning in every room" },
  { icon: WashingMachine, label: "Washer & dryer in unit" },
  { icon: Utensils, label: "Fully equipped kitchen" },
  { icon: Coffee, label: "Keurig coffee station" },
  { icon: Tv, label: "Fire TVs in every room" },
  { icon: Car, label: "Covered parking, space #2" },
  { icon: ShieldCheck, label: "Gated building with security" },
];

export function Amenities({ href }: { href: string }) {
  return (
    <>
      <ul className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
        {amenities.map(({ icon: Icon, label }) => {
          const topic = amenityTopics[label];
          const inner = (
            <>
              <Icon className="size-6 shrink-0" strokeWidth={1.4} aria-hidden />
              <span className="flex-1">{label}</span>
              {topic && <ChevronRight className="size-4 shrink-0 text-faint" aria-hidden />}
            </>
          );
          return (
            <li key={label}>
              {topic ? (
                <Link href={topicHrefByTitle(topic)} className="group flex items-center gap-4 text-[16px] hover:underline hover:underline-offset-4">
                  {inner}
                </Link>
              ) : (
                <span className="flex items-center gap-4 text-[16px]">{inner}</span>
              )}
            </li>
          );
        })}
      </ul>
      <Link href={href} className={`${btn.secondary} mt-6`}>
        Everything about the apartment
      </Link>
    </>
  );
}

export function ContactCard({ contactHref }: { contactHref: string }) {
  return (
    <div className={`${card} p-5 md:p-6`}>
      <Hosts />
      <ul className="mt-5 space-y-3 text-[15px]">
        <li className="flex gap-3">
          <MessageCircle className="mt-0.5 size-5 shrink-0" strokeWidth={1.6} aria-hidden />
          <span>
            <strong className="font-semibold">Questions, requests or anything urgent:</strong> message us through the Airbnb app. That&rsquo;s the
            fastest way to reach us.
          </span>
        </li>
        <li className="flex gap-3">
          <ShieldCheck className="mt-0.5 size-5 shrink-0" strokeWidth={1.6} aria-hidden />
          <span>
            <strong className="font-semibold">At the gate:</strong> building security, just left of the main gate.
          </span>
        </li>
      </ul>
      <div className="mt-5 flex flex-wrap gap-3">
        <a href={`tel:${property.securityDesk.phone}`} className={btn.soft}>
          <Phone className="size-4" /> {property.securityDesk.label}
        </a>
        <Link href={contactHref} className={btn.soft}>
          Emergency numbers <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}
