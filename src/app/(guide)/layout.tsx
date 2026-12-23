import { TabBar } from "@/components/TabBar";

export default function GuideLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <main className="min-h-dvh pb-[var(--tabbar-total)]">{children}</main>
      <TabBar />
    </>
  );
}
