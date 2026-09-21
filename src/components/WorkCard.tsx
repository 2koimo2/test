import Link from "next/link";
import type { Work } from "@/lib/types";
import { workThumbnail } from "@/lib/video";
import Thumb from "./Thumb";

export default function WorkCard({ work }: { work: Work }) {
  return (
    <Link href={`/works/${work.id}`} className="group block">
      <div className="overflow-hidden">
        <div className="transition-transform duration-500 group-hover:scale-[1.03]">
          <Thumb
            seed={work.id}
            imageUrl={workThumbnail(work)}
            alt={`${work.title} 썸네일`}
            label={work.duration}
            playable={Boolean(work.videoUrl)}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          />
        </div>
      </div>
      <h3 className="mt-4 text-lg font-medium">{work.title}</h3>
      <p className="mt-1 text-sm text-muted">
        {work.category} · {work.year}
      </p>
    </Link>
  );
}
