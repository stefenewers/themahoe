"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { ChevronsDown, ChevronsUp } from "lucide-react";
import { headerBtn } from "../ui";

interface TopicState {
  isOpen: (id: number) => boolean;
  toggle: (id: number) => void;
  setAll: (open: boolean) => void;
  reveal: (id: number) => void;
}

const Ctx = createContext<TopicState | null>(null);

export function useTopicState() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useTopicState outside TopicStateProvider");
  return ctx;
}

function flash(id: number) {
  // Previously visited routes stay mounted (hidden) for instant back/forward, so pick the visible copy.
  const el = [...document.querySelectorAll<HTMLElement>(`[id="topic-${id}"]`)].find((n) => n.offsetParent !== null);
  if (!el) return;
  requestAnimationFrame(() => {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    el.classList.remove("topic-flash");
    void el.offsetWidth;
    el.classList.add("topic-flash");
  });
}

/** Expanded/collapsed state for the topic cards of one subcategory. All expanded by default. */
export function TopicStateProvider({ ids, children }: { ids: number[]; children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState<Set<number>>(() => new Set());

  const reveal = useCallback((id: number) => {
    setCollapsed((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setTimeout(() => flash(id), 30);
  }, []);

  // Deep links: /info/cat/sub#topic-123 → expand, scroll and highlight.
  useEffect(() => {
    const fromHash = () => {
      const m = window.location.hash.match(/^#topic-(\d+)$/);
      if (m && ids.includes(Number(m[1]))) reveal(Number(m[1]));
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [ids, reveal]);

  const value = useMemo<TopicState>(
    () => ({
      isOpen: (id) => !collapsed.has(id),
      toggle: (id) =>
        setCollapsed((prev) => {
          const next = new Set(prev);
          if (next.has(id)) next.delete(id);
          else next.add(id);
          return next;
        }),
      setAll: (open) => setCollapsed(open ? new Set() : new Set(ids)),
      reveal,
    }),
    [collapsed, ids, reveal],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function CollapseExpandButtons() {
  const { setAll } = useTopicState();
  return (
    <>
      <button type="button" className={headerBtn} onClick={() => setAll(false)} aria-label="Collapse all">
        <span className="grid size-[24px] place-items-center rounded-full border-[1.5px] border-white/95">
          <ChevronsUp className="size-4" strokeWidth={2} />
        </span>
      </button>
      <button type="button" className={headerBtn} onClick={() => setAll(true)} aria-label="Expand all">
        <span className="grid size-[24px] place-items-center rounded-full border-[1.5px] border-white/95">
          <ChevronsDown className="size-4" strokeWidth={2} />
        </span>
      </button>
    </>
  );
}
