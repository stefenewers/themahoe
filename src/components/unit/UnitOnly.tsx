import type { Unit } from "@/config/property";

/**
 * Content for one unit only. Both versions are prerendered; the head script marks
 * <html data-unit> and CSS hides the other one before first paint.
 */
export function UnitOnly({ unit, children, inline = false }: { unit: Unit; children: React.ReactNode; inline?: boolean }) {
  return inline ? (
    <span data-only-unit={unit}>{children}</span>
  ) : (
    <div data-only-unit={unit} className="contents">
      {children}
    </div>
  );
}
