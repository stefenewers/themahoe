"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, Search, X } from "lucide-react";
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
      <mark key={i} className="rounded-sm bg-teal/35 px-0.5 text-inherit">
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

    const source = document.documentElement.dataset.source;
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
  }, [index, query]);

  const total = results ? results.title.length + results.content.length : 0;

  return (
    <div className="mx-auto max-w-[750px] p-3 md:p-4">
      <form role="search" onSubmit={(e) => (e.preventDefault(), inputRef.current?.blur())} className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-mocha" aria-hidden />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search the guide…"
          aria-label="Search the guide"
          autoFocus
          enterKeyHint="search"
          className="h-[52px] w-full rounded-card bg-white pl-12 pr-12 text-[16px] shadow-card outline-none ring-mocha/40 placeholder:text-muted focus:ring-2 [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => (setQuery(""), inputRef.current?.focus())}
            className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-black/5"
            aria-label="Clear search"
          >
            <X className="size-5" />
          </button>
        )}
      </form>

      {!query.trim() && (
        <div className="mt-5">
          <p className="mb-3 text-[13px] font-bold uppercase tracking-wider text-muted">Popular searches</p>
          <div className="flex flex-wrap gap-2">
            {QUICK.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setQuery(q)}
                className="rounded-full border border-black/10 bg-white px-4 py-2 text-[14px] font-semibold shadow-sm hover:border-mocha hover:text-mocha"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {failed && <p className="mt-6 text-center text-muted">Search is unavailable offline. Please check your connection.</p>}
      {query.trim() && !index && !failed && <p className="mt-6 text-center text-muted">Loading…</p>}

      {results && (
        <div className="mt-5" aria-live="polite">
          <p className="mb-3 text-[14px] text-muted">
            {total ? `${total} result${total === 1 ? "" : "s"}` : "No results"}
            {results.fuzzy && total > 0 && " (showing close matches)"}
          </p>
          {!total && <p className="text-[15px]">Try a different word, or browse the guide from the Info tab.</p>}

          {results.title.length > 0 && (
            <ResultGroup label="Title matches">
              {results.title.map((e) => (
                <Result key={e.id} entry={e} variants={results.variants} showSnippet={false} />
              ))}
            </ResultGroup>
          )}
          {results.content.length > 0 && (
            <ResultGroup label="Content matches">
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
    <section className="mb-6">
      <h2 className="mb-2 text-[13px] font-bold uppercase tracking-wider text-mocha">{label}</h2>
      <ul className="flex flex-col gap-2.5">{children}</ul>
    </section>
  );
}

function Result({ entry, variants, showSnippet }: { entry: Indexed; variants: string[][]; showSnippet: boolean }) {
  const snip = showSnippet ? snippet(entry, variants) : null;
  return (
    <li data-hide-for={entry.hideFor.join(" ") || undefined}>
      <Link href={entry.href} className="flex items-center gap-3 rounded-card bg-white p-4 shadow-card hover:bg-white/80">
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-semibold text-muted">
            {entry.cat === entry.sub ? entry.cat : `${entry.cat} › ${entry.sub}`}
          </p>
          <p className="text-[16px] font-bold leading-snug">
            <Highlight text={entry.title} ranges={findRanges(entry.t, variants)} />
          </p>
          {snip && (
            <p className="mt-1 line-clamp-3 text-[14px] leading-snug text-ink/80">
              <Highlight text={snip.text} ranges={snip.ranges} />
            </p>
          )}
        </div>
        <ChevronRight className="size-5 shrink-0 text-mocha" strokeWidth={1.5} />
      </Link>
    </li>
  );
}
