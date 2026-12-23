import { TabBar } from "@/components/nav/TabBar";
import { TopNav } from "@/components/nav/TopNav";
import { NavTracker } from "@/components/nav/BackButton";

export default function GuideLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <NavTracker />
      <TopNav />
      <main className="min-h-dvh pb-[calc(var(--tabbar-total)+8px)] lg:pb-0">{children}</main>
      <TabBar />
    </>
  );
}
