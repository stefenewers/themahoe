"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

/** The visible element with this id (hidden, previously-visited pages stay mounted). */
function visibleById(id: string): HTMLElement | null {
  const all = document.querySelectorAll<HTMLElement>(`[id="${CSS.escape(id)}"]`);
  return [...all].find((el) => el.getClientRects().length > 0) ?? null;
}

/** Scroll to a topic and briefly highlight it. */
export function focusTopic(id: string, smooth = true) {
  const el = visibleById(id);
  if (!el) return false;
  el.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
  el.classList.remove("topic-flash");
  void el.offsetWidth;
  el.classList.add("topic-flash");
  return true;
}

/**
 * Renders sanitized topic HTML and progressively enhances it:
 *  - internal links use client-side navigation; same-page links scroll + highlight
 *  - `.yt-lite` placeholders become click-to-play youtube-nocookie players
 *  - gated Wi-Fi placeholders are filled from /api/wifi when a guest key is present
 */
export function TopicBody({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    root.querySelectorAll<HTMLDivElement>(".yt-lite[data-yt]").forEach((el) => {
      if (el.childElementCount) return;
      const id = el.dataset.yt!;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("aria-label", "Play video");
      btn.style.backgroundImage = `url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)`;
      btn.addEventListener(
        "click",
        () => {
          const iframe = document.createElement("iframe");
          iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;
          iframe.title = "How-to video";
          iframe.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen";
          iframe.allowFullscreen = true;
          el.replaceChildren(iframe);
        },
        { once: true },
      );
      el.appendChild(btn);
    });

    const secrets = root.querySelectorAll<HTMLElement>("[data-wifi]");
    if (secrets.length) {
      const key = new URLSearchParams(window.location.search).get("key") ?? localStorage.getItem("mahoe_guest_key");
      if (key) {
        fetch(`/api/wifi?key=${encodeURIComponent(key)}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((data: { password?: string } | null) => {
            if (!data?.password) return;
            localStorage.setItem("mahoe_guest_key", key);
            secrets.forEach((el) => {
              el.textContent = data.password!;
              el.removeAttribute("data-wifi");
            });
          })
          .catch(() => {});
      }
    }
  }, [html]);

  const onClick = (e: React.MouseEvent) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[data-internal]");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    const url = new URL(a.href);
    if (url.pathname === pathname && url.hash) {
      history.pushState(null, "", url.hash);
      focusTopic(url.hash.slice(1));
    } else {
      router.push(url.pathname + url.hash);
    }
  };

  return <div ref={ref} className="topic-body" onClick={onClick} dangerouslySetInnerHTML={{ __html: html }} />;
}
