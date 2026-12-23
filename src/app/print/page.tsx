import type { Metadata } from "next";
import { property } from "@/config/property";
import { getCategories, subcategoryHref } from "@/lib/guidebook";
import { resolveHtml } from "@/lib/tokens";
import { PrintToolbar } from "./PrintToolbar";
import "./print.css";

export const metadata: Metadata = { title: "Print / PDF", robots: { index: false } };

/** The whole guidebook on one page, styled for print / Save as PDF. */
export default function PrintPage() {
  const categories = getCategories();

  return (
    <div className="print-doc bg-white text-ink">
      <PrintToolbar />

      <section className="print-cover">
        {/* eslint-disable-next-line @next/next/no-img-element -- print needs a plain <img> */}
        <img src={"/images/cover/cover-desktop.jpg"} alt="" className="print-cover-img" />
        <div className="print-cover-text">
          <span className="mx-auto mb-5 block h-0.5 w-10 bg-teal" />
          <h1 className="text-[34px] font-bold">{property.name}</h1>
          <p className="mt-2 text-[15px]">{property.address.full}</p>
          <p className="mt-6 text-[13px] uppercase tracking-[0.2em]">Guest Guidebook</p>
        </div>
      </section>

      <section className="print-toc">
        <h2 className="mb-5 text-[24px] font-bold">Contents</h2>
        <ol className="space-y-3">
          {categories.map((c) => (
            <li key={c.id} data-hide-for={c.hiddenForSources.join(" ") || undefined}>
              <a href={`#cat-${c.id}`} className="text-[16px] font-bold">
                {c.title}
              </a>
              {c.subcategories.length > 1 && (
                <ul className="mt-1 columns-2 gap-8 pl-4 text-[13px] text-muted">
                  {c.subcategories.map((s) => (
                    <li key={s.id}>
                      <a href={`#sub-${s.id}`}>{s.title}</a>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      </section>

      {categories.map((c) => (
        <section key={c.id} id={`cat-${c.id}`} className="print-category" data-hide-for={c.hiddenForSources.join(" ") || undefined}>
          <h2 className="print-cat-title">{c.title}</h2>
          {c.subcategories.map((s) => (
            <div key={s.id} id={`sub-${s.id}`} className="print-sub">
              {(c.subcategories.length > 1 || s.title !== c.title) && <h3 className="print-sub-title">{s.title}</h3>}
              {s.topics.map((t) => (
                <article key={t.id} className="print-topic">
                  {t.photo && (
                    // eslint-disable-next-line @next/next/no-img-element -- print needs a plain <img>
                    <img src={t.photo.src} alt={t.photo.alt} width={t.photo.width} height={t.photo.height} className="print-photo" />
                  )}
                  {t.title !== s.title && <h4 className="print-topic-title">{t.title}</h4>}
                  {t.dynamic === "weather" ? (
                    <p className="topic-body">For the live Kingston forecast, open {property.siteUrl.replace(/^https?:\/\//, "")}{subcategoryHref(c, s)}.</p>
                  ) : (
                    <div className="topic-body" dangerouslySetInnerHTML={{ __html: resolveHtml(t.html) }} />
                  )}
                  {t.place && (
                    <p className="print-place">
                      📍 {t.place.name} · {t.place.lat.toFixed(5)}, {t.place.lng.toFixed(5)}
                    </p>
                  )}
                </article>
              ))}
            </div>
          ))}
        </section>
      ))}

      <footer className="print-footer">
        {property.name} · {property.address.full}
      </footer>
    </div>
  );
}
