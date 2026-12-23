import { Sidebar } from "@/components/info/Sidebar";
import { ShareButton } from "@/components/ShareButton";
import { PrintLink } from "@/components/AppHeader";
import { headerBtn } from "@/components/ui";
import { getNavTree } from "@/lib/guidebook";

/**
 * Below 1200px: pages render full-width (grid / topic list).
 * At 1200px+: Touch Stay-style two panes, 1170px wide — category accordion left, content right.
 */
export default function InfoLayout({ children }: { children: React.ReactNode }) {
  const nav = getNavTree();
  return (
    <div className="dotted-bg min-h-[calc(100dvh-var(--tabbar-total))]">
      <div className="desk:mx-auto desk:flex desk:max-w-[1170px] desk:items-start desk:gap-[30px] desk:pt-[15px]">
        <aside
          className="sticky top-[15px] hidden max-h-[calc(100dvh-var(--tabbar-total)-30px)] w-[445px] shrink-0 flex-col overflow-hidden bg-page shadow-card desk:flex"
          aria-label="Guide sections"
        >
          <div className="flex h-[70px] shrink-0 items-center justify-end bg-mocha px-2 text-white">
            <ShareButton className={headerBtn} />
            <PrintLink />
          </div>
          <nav className="overflow-y-auto overscroll-contain">
            <Sidebar categories={nav} />
          </nav>
        </aside>
        <div className="min-w-0 flex-1 desk:min-h-[calc(100dvh-var(--tabbar-total)-30px)] desk:bg-page desk:shadow-card">{children}</div>
      </div>
    </div>
  );
}
