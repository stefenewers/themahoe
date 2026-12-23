import type { TopicVideo as Video } from "@/data/types";

/** A short, silent how-to clip. Loads nothing until the guest taps play. */
export function TopicVideo({ video }: { video: Video }) {
  return (
    <figure className="mb-6">
      <video
        controls
        playsInline
        muted
        preload="none"
        poster={video.poster}
        width={video.width}
        height={video.height}
        className="h-auto max-h-[min(60vh,460px)] w-auto max-w-full rounded-2xl bg-black"
        aria-label={video.caption}
      >
        <source src={video.src} type="video/mp4" />
      </video>
      <figcaption className="mt-2 text-[14px] text-muted">{video.caption}</figcaption>
    </figure>
  );
}
