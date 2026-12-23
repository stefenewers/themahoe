import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { ShareButton } from "./ShareButton";
import { property } from "@/config/property";
import { headerBtn } from "./ui";


/** Default header: property title left, Share + Print/PDF right. */
export function AppHeader({ title = property.name, className = "" }: { title?: string; className?: string }) {
  return (
    <header
      className={`sticky top-0 z-30 flex h-[var(--header-h)] items-center justify-between bg-mocha pl-4 pr-2 text-white print:hidden ${className}`}
    >
      <h1 className="truncate text-[18px] font-bold">{title}</h1>
      <div className="flex items-center">
        <ShareButton className={headerBtn} />
        <PrintLink />
      </div>
    </header>
  );
}

export function PrintLink() {
  return (
    <Link href="/print?auto=1" prefetch={false} className={headerBtn} aria-label="Print or save as PDF">
      <Printer className="size-[22px]" strokeWidth={1.5} />
    </Link>
  );
}

export function BackLink({ href }: { href: string }) {
  return (
    <Link href={href} className={`${headerBtn} -ml-2 shrink-0`} aria-label="Back">
      <ArrowLeft className="size-[22px]" strokeWidth={1.75} />
    </Link>
  );
}
