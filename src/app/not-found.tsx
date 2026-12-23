import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center p-6 text-center">
      <div>
        <span className="mx-auto mb-5 block h-0.5 w-10 bg-teal" />
        <h1 className="text-[24px] font-bold">Page not found</h1>
        <p className="mt-2 text-muted">That page isn&rsquo;t in The Mahoe guide.</p>
        <Link href="/info" className="mt-6 inline-block rounded-[4px] bg-mocha px-6 py-3 text-[13px] font-bold uppercase tracking-[0.12em] text-white">
          Open the guide
        </Link>
      </div>
    </main>
  );
}
