import Link from "next/link";
import { getImageProps } from "next/image";
import { MapPin } from "lucide-react";
import { property } from "@/config/property";

export default function HomePage() {
  const common = { alt: "", sizes: "100vw", priority: true };
  const {
    props: { srcSet: landscape },
  } = getImageProps({ ...common, src: "/images/cover/cover-desktop.jpg", width: 1920, height: 1280 });
  const {
    props: { srcSet: portrait, ...img },
  } = getImageProps({ ...common, src: "/images/cover/cover-mobile.jpg", width: 680, height: 1020 });

  return (
    <section className="relative flex h-[calc(100dvh-var(--tabbar-total))] min-h-[480px] items-center justify-center overflow-hidden text-white">
      <picture>
        <source media="(min-aspect-ratio: 1/1)" srcSet={landscape} />
        <img {...img} srcSet={portrait} className="absolute inset-0 size-full object-cover" alt="The Mahoe apartment interior" />
      </picture>
      {/* 10% overlay + soft centre vignette so the white text stays crisp */}
      <div className="absolute inset-0 bg-black/10" aria-hidden />
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(ellipse 60% 45% at 50% 50%, rgb(0 0 0 / 0.28), transparent 75%)" }}
        aria-hidden
      />

      <div className="relative flex flex-col items-center px-6 text-center [text-shadow:0_1px_8px_rgb(0_0_0/0.35)]">
        <span className="mb-6 h-0.5 w-10 bg-teal" aria-hidden />
        <h1 className="text-[32px] font-bold leading-tight md:text-[36px]">{property.name}</h1>
        <address className="mt-5 flex flex-col items-center text-[16px] not-italic leading-relaxed">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-4" aria-hidden /> {property.address.line1}
          </span>
          <span>{property.address.line2}</span>
        </address>
        <Link
          href="/info"
          className="mt-8 rounded-[4px] border border-white/40 bg-mocha/85 px-7 py-3.5 text-[13px] font-bold uppercase tracking-[0.12em] text-white shadow-lg backdrop-blur-sm transition-colors [text-shadow:none] hover:bg-mocha"
        >
          Get started
        </Link>
      </div>
    </section>
  );
}
