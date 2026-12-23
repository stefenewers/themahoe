import "server-only";
import Link from "next/link";
import { ChevronDown, ChevronRight } from "lucide-react";
import { apartmentShortcuts, faqPicks, faqTopic } from "@/config/home";
import { getFaqs, rewritePlaceLinks, topicHrefByTitle } from "@/lib/guidebook";
import { resolveHtml } from "@/lib/tokens";
import { TopicBody } from "../guide/TopicBody";

/** "In the apartment": one tap from Home to how each part of the home works. */
export function ApartmentShortcuts() {
  return (
    <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
      {apartmentShortcuts.map(({ label, icon: Icon, topic }) => (
        <li key={label}>
          <Link
            href={topicHrefByTitle(topic)}
            className="pressable flex h-full flex-col gap-2.5 rounded-2xl border border-line-strong p-3.5 transition-colors hover:border-ink"
          >
            <Icon className="size-6" strokeWidth={1.5} aria-hidden />
            <span className="text-[14px] font-medium leading-tight">{label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** "Quick answers": the most asked questions, answered in place. */
export function QuickAnswers() {
  const { href, faqs } = getFaqs(faqTopic);
  const picks = faqPicks.map((q) => {
    const faq = faqs.find((f) => f.question === q);
    if (!faq) throw new Error(`Quick answers: FAQ question not found: "${q}" (see src/config/home.ts)`);
    return faq;
  });
  return (
    <>
      <ul className="border-t border-line">
        {picks.map((f) => (
          <li key={f.n} data-only-unit={f.unit ?? undefined} className="border-b border-line">
            <details className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[16px] font-medium [&::-webkit-details-marker]:hidden">
                {f.question}
                <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <div className="pb-5 text-[15px]">
                <TopicBody html={rewritePlaceLinks(resolveHtml(f.answer))} />
              </div>
            </details>
          </li>
        ))}
      </ul>
      <Link href={href} className="mt-5 inline-flex items-center gap-1 text-[15px] font-semibold underline underline-offset-4">
        See all{" "}
        {(["2br", "1br"] as const).map((u) => (
          <span key={u} data-only-unit={u}>
            {faqs.filter((f) => !f.unit || f.unit === u).length}
          </span>
        ))}{" "}
        questions <ChevronRight className="size-4" aria-hidden />
      </Link>
    </>
  );
}
