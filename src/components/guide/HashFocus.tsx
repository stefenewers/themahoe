"use client";

import { useEffect } from "react";
import { focusTopic } from "./TopicBody";

/**
 * On arrival with #topic-123 (or a later hash change), highlight that topic.
 * "On this page" links scroll in place without adding history entries, so the
 * Back button leaves the page instead of stepping through every chip.
 */
export function HashFocus() {
  useEffect(() => {
    const run = (smooth: boolean) => {
      const id = decodeURIComponent(location.hash.slice(1));
      if (id) requestAnimationFrame(() => focusTopic(id, smooth));
    };
    run(false);
    const onHash = () => run(true);
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('nav[aria-label="On this page"] a[href^="#"]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      const hash = a.getAttribute("href")!;
      history.replaceState(history.state, "", hash);
      focusTopic(hash.slice(1));
    };
    window.addEventListener("hashchange", onHash);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("click", onClick);
    };
  }, []);
  return null;
}
