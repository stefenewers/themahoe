"use client";

import { useEffect } from "react";
import { focusTopic } from "./TopicBody";

/** On arrival with #topic-123 (or a later hash change), highlight that topic. */
export function HashFocus() {
  useEffect(() => {
    const run = (smooth: boolean) => {
      const id = decodeURIComponent(location.hash.slice(1));
      if (id) requestAnimationFrame(() => focusTopic(id, smooth));
    };
    run(false);
    const onHash = () => run(true);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  return null;
}
