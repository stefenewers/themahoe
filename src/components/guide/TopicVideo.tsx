import type { TopicVideo as Video } from "@/data/types";

/** Short, silent how-to clips. Nothing loads until the guest taps play. Two sit side by side. */
export function TopicVideos({ videos }: { videos: Video[] }) {
  const pair = videos.length > 1;
  return (
    <div className={`mb-6 ${pair ? "grid max-w-[560px] grid-cols-2 gap-3" : ""}`}>
      {videos.map((v) => (
        <figure key={v.src}>
          <video
            controls
            playsInline
            muted
            preload="none"
            poster={v.poster}
            width={v.width}
            height={v.height}
            className={`h-auto rounded-2xl bg-black ${pair ? "w-full" : "max-h-[min(60vh,460px)] w-auto max-w-full"}`}
            aria-label={v.caption}
          >
            <source src={v.src} type="video/mp4" />
          </video>
          <figcaption className="mt-2 text-[14px] leading-snug text-muted">{v.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}
