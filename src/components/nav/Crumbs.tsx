import Link from "next/link";
import { BackButton } from "./BackButton";

/** Desktop: back arrow + breadcrumb trail (phones use the PageHeader back arrow). */
export function Crumbs({ trail }: { trail: { href: string; label: string }[] }) {
  if (!trail.length) return null;
  const parent = trail[trail.length - 1];
  return (
    <nav aria-label="Breadcrumb" className="mb-4 hidden items-center gap-3 text-[14px] text-muted lg:flex">
      <BackButton
        href={parent.href}
        label={`Back to ${parent.label}`}
        className="pressable grid size-8 place-items-center rounded-full border border-line-strong text-ink hover:border-ink"
      />
      <ol className="flex items-center gap-2">
        {trail.map((c, i) => (
          <li key={c.href} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden>›</span>}
            <Link href={c.href} className="hover:text-ink hover:underline">
              {c.label}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
