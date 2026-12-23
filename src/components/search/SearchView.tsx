"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { useBookingSource } from "@/lib/commerce/cart";
import { chip } from "../ui";
import type { SearchEntry } from "@/app/search-index.json/route";

const QUICK = ["WiFi", "Check-in", "Parking", "Pool", "Grocery", "Beach", "Checkout"];

// ---------------------------------------------------------------- normalization
/** Lowercase, strip accents & hyphens, collapse punctuation to single spaces; keep a map to original indexes. */
function normalize(s: string): { norm: string; map: number[] } {
  let norm = "";
  const map: number[] = [];
  for (let i = 0; i < s.length; i++) {
    let ch = s[i].normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()[0] ?? "";
    if (ch === "-" || ch === "\u2011" || ch === "'" || ch === "\u2019") continue;
    if (!/[a-z0-9]/.test(ch)) ch = " ";
    if (ch === " " && (norm.length === 0 || norm[norm.length - 1] === " ")) continue;
    norm += ch;
    map.push(i);
  }
  return { norm, map };
}

interface Indexed extends SearchEntry {
  t: ReturnType<typeof normalize>;
  head: string;
  body: ReturnType<typeof normalize>;
}

function editDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      best = Math.min(best, cur[j]);
    }
    if (best > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

type Range = [number, number];

function findRanges(n: { norm: string; map: number[] }, variants: string[][]): Range[] {
  const out: Range[] = [];
  for (const alts of variants)
    for (const v of alts) {
      let from = 0;
      let idx: number;
      while ((idx = n.norm.indexOf(v, from)) !== -1) {
        out.push([n.map[idx], n.map[idx + v.length - 1] + 1]);
        from = idx + v.length;
      }
    }
  return out.sort((a, b) => a[0] - b[0]);
}

function Highlight({ text, ranges }: { text: string; ranges: Range[] }) {
  const parts: React.ReactNode[] = [];
  let pos = 0;
  ranges.forEach(([s, e], i) => {
    if (s < pos) return;
    if (s > pos) parts.push(text.slice(pos, s));
    parts.push(
      <mark key={i} className="rounded-sm bg-brand-tint px-0.5 text-inherit">
        {text.slice(s, e)}
      </mark>,
    );
    pos = e;
  });
  parts.push(text.slice(pos));
  return <>{parts}</>;
}

function snippet(entry: Indexed, variants: string[][]): { text: string; ranges: Range[] } {
  const ranges = findRanges(entry.body, variants);
  const flat = entry.text.replace(/\s+/g, " ");
  if (!ranges.length) return { text: flat.slice(0, 140), ranges: [] };
  // Re-run on the flattened text so offsets line up.
  const n = normalize(flat);
  const r = findRanges(n, variants);
  const first = r[0] ?? [0, 0];
  const start = Math.max(0, first[0] - 50);
  const end = Math.min(flat.length, start + 170);
  const prefix = start > 0 ? "…" : "";
  const suffix = end < flat.length ? "…" : "";
  const text = prefix + flat.slice(start, end) + suffix;
  const shift = prefix.length - start;
  return {
    text,
    ranges: r.filter(([s, e]) => s >= start && e <= end).map(([s, e]) => [s + shift, e + shift] as Range),
  };
}

// ---------------------------------------------------------------- component
let indexPromise: Promise<Indexed[]> | null = null;
function loadIndex(): Promise<Indexed[]> {
  indexPromise ??= fetch("/search-index.json")
    .then((r) => r.json() as Promise<SearchEntry[]>)
    .then((entries) =>
      entries.map((e) => ({
        ...e,
        t: normalize(e.title),
        head: normalize([e.title, e.sub, e.cat, ...e.tags].join(" ")).norm,
        body: normalize(e.text),
      })),
    )
    .catch((err) => {
      indexPromise = null;
      throw err;
    });
  return indexPromise;
}

export function SearchView() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [index, setIndex] = useState<Indexed[] | null>(null);
  const [failed, setFailed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const source = useBookingSource();

  useEffect(() => {
    loadIndex().then(setIndex, () => setFailed(true));
  }, []);

  // Keep ?q= in the URL so Back returns to the same results.
  useEffect(() => {
    const t = setTimeout(() => {
      const q = query.trim();
      router.replace(q ? `${pathname}?q=${encodeURIComponent(q)}` : pathname, { scroll: false });
    }, 300);
    return () => clearTimeout(t);
  }, [query, pathname, router]);

  const results = useMemo(() => {
    if (!index) return null;
    const terms = normalize(query).norm.split(" ").filter(Boolean);
    if (!terms.length) return null;

    const pool = index.filter((e) => !(source && e.hideFor.includes(source)));
    const vocab = new Set<string>();

    const run = (variants: string[][]) => {
      const title: Indexed[] = [];
      const content: { e: Indexed; score: number }[] = [];
      for (const e of pool) {
        const inHead = variants.every((alts) => alts.some((v) => e.head.includes(v)));
        if (inHead) title.push(e);
        else if (variants.every((alts) => alts.some((v) => e.head.includes(v) || e.body.norm.includes(v)))) {
          const score = variants.reduce((s, alts) => s + alts.reduce((k, v) => k + e.body.norm.split(v).length - 1, 0), 0);
          content.push({ e, score });
        }
      }
      title.sort((a, b) => Number(!a.t.norm.includes(variants[0][0])) - Number(!b.t.norm.includes(variants[0][0])));
      content.sort((a, b) => b.score - a.score);
      return { title, content: content.map((c) => c.e) };
    };

    let variants = terms.map((t) => [t]);
    let res = run(variants);
    let fuzzy = false;

    if (!res.title.length && !res.content.length) {
      // Typo tolerance: expand each term to close vocabulary words.
      for (const e of pool) for (const w of `${e.head} ${e.body.norm}`.split(" ")) if (w.length > 2) vocab.add(w);
      variants = terms.map((t) => {
        if (t.length < 4) return [t];
        const max = t.length > 6 ? 2 : 1;
        const close = [...vocab].filter((w) => editDistance(t, w.slice(0, t.length + 1), max) <= max).slice(0, 8);
        return close.length ? close : [t];
      });
      res = run(variants);
      fuzzy = true;
    }
    return { ...res, variants, fuzzy };
  }, [index, query, source]);

  const total = results ? results.title.length + results.content.length : 0;

  return (
    <div className="mx-auto max-w-[760px] px-6 pb-10 pt-4 md:px-10 lg:pt-10">
      <h1 className="mb-5 hidden text-[30px] font-bold tracking-[-0.02em] lg:block">Search the guide</h1>
      <form role="search" onSubmit={(e) => (e.preventDefault(), inputRef.current?.blur())} className="relative">
        <Search className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-ink" strokeWidth={2.25} aria-hidden />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Wi-Fi, parking, beaches…"
          aria-label="Search the guide"
          autoFocus
          enterKeyHint="search"
          className="h-14 w-full rounded-full border border-line-strong bg-white pl-[52px] pr-14 text-[16px] shadow-float outline-none transition-shadow placeholder:text-muted focus:border-ink [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => (setQuery(""), inputRef.current?.focus())}
            className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-surface text-ink hover:bg-line"
            aria-label="Clear search"
          >
            <X className="size-4" aria-hidden />
          </button>
        )}
      </form>

      {!query.trim() && (
        <div className="mt-8">
          <p className="mb-3 text-[15px] font-semibold">Popular with guests</p>
          <div className="flex flex-wrap gap-2">
            {QUICK.map((q) => (
              <button key={q} type="button" onClick={() => setQuery(q)} className={chip(false)}>
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {failed && <p className="mt-8 text-center text-muted">Search is unavailable offline. Please check your connection.</p>}
      {query.trim() && !index && !failed && <p className="mt-8 text-center text-muted">Loading…</p>}

      {results && (
        <div className="mt-6" aria-live="polite">
          <p className="mb-2 text-[14px] text-muted">
            {total ? `${total} result${total === 1 ? "" : "s"}` : "No results"}
            {results.fuzzy && total > 0 && " · showing close matches"}
          </p>
          {!total && <p className="text-[15px]">Try a different word, or browse the guide.</p>}

          {results.title.length > 0 && (
            <ResultGroup label="Best matches">
              {results.title.map((e) => (
                <Result key={e.id} entry={e} variants={results.variants} showSnippet={false} />
              ))}
            </ResultGroup>
          )}
          {results.content.length > 0 && (
            <ResultGroup label="Mentioned in">
              {results.content.map((e) => (
                <Result key={e.id} entry={e} variants={results.variants} showSnippet />
              ))}
            </ResultGroup>
          )}
        </div>
      )}
    </div>
  );
}

function ResultGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="mt-4">
      <h2 className="mb-1 text-[13px] font-semibold uppercase tracking-wide text-muted">{label}</h2>
      <ul className="divide-y divide-line">{children}</ul>
    </section>
  );
}

function Result({ entry, variants, showSnippet }: { entry: Indexed; variants: string[][]; showSnippet: boolean }) {
  const snip = showSnippet ? snippet(entry, variants) : null;
  return (
    <li data-hide-for={entry.hideFor.join(" ") || undefined}>
      <Link href={entry.href} className="group flex items-start gap-4 py-4">
        <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-brand-soft">
          {entry.thumb && <Image src={entry.thumb} alt="" fill sizes="64px" className="object-cover" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[16px] font-semibold leading-snug group-hover:underline">
            <Highlight text={entry.title} ranges={findRanges(entry.t, variants)} />
          </p>
          <p className="mt-0.5 text-[14px] text-muted">{entry.cat === entry.sub ? entry.cat : `${entry.cat} · ${entry.sub}`}</p>
          {snip && (
            <p className="mt-1 line-clamp-2 text-[14px] leading-snug text-ink/80">
              <Highlight text={snip.text} ranges={snip.ranges} />
            </p>
          )}
        </div>
      </Link>
    </li>
  );
}
