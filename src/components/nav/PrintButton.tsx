import Link from "next/link";
import { Printer } from "lucide-react";
import { iconCircle, iconGhost } from "../ui";

export function PrintButton({ variant = "ghost" }: { variant?: "ghost" | "circle" }) {
  return (
    <Link
      href="/print?auto=1"
      prefetch={false}
      className={variant === "circle" ? iconCircle : iconGhost}
      aria-label="Print or save as PDF"
      title="Print or save as PDF"
    >
      <Printer className="size-[18px]" strokeWidth={1.75} />
    </Link>
  );
}
