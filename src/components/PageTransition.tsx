import { ViewTransition } from "react";

/** Soft fade-and-rise between pages (nav bars stay anchored). Put in each page, not layouts. */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}

/** Shared-element morph, e.g. a place card photo → the place page hero. */
export function Morph({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <ViewTransition name={name} share="morph" default="none">
      {children}
    </ViewTransition>
  );
}
