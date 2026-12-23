import { TabBar } from "@/components/nav/TabBar";
import { TopNav } from "@/components/nav/TopNav";

export default function GuideLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <TopNav />
      <main className="min-h-dvh pb-[calc(var(--tabbar-total)+8px)] lg:pb-0">{children}</main>
      <TabBar />
    </>
  );
}
