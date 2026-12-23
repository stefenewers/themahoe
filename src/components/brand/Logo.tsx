import Link from "next/link";
import { property } from "@/config/property";

export function Monogram({ className = "size-8" }: { className?: string }) {
  return (
    <span className={`relative grid shrink-0 place-items-center rounded-[10px] bg-brand text-white ${className}`} aria-hidden>
      <span className="text-[0.95em] font-bold leading-none">M</span>
      <span className="absolute bottom-[18%] h-[2px] w-[28%] rounded-full bg-teal" />
    </span>
  );
}

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label={`${property.name} home`}>
      <Monogram className="size-9 text-[18px]" />
      <span className="text-[19px] font-bold tracking-[-0.015em] text-ink">{property.name}</span>
    </Link>
  );
}
