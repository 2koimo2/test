import Link from "next/link";
import type { Work } from "@/lib/types";
import FlatTape from "./FlatTape";
import { InfoRow, directorsOf } from "./WorkInfo";

// "project" 제목 + VHS 작품 5열 격자 (전시 상세 Figma 22:477~, 멤버 상세 Figma 25:1184~)
export default function ProjectGrid({
  works,
  className = "",
}: {
  works: Work[];
  className?: string;
}) {
  return (
    <section
      aria-labelledby="project-grid-heading"
      className={`w-full max-w-[1604px] px-6 ${className}`}
    >
      <h2
        id="project-grid-heading"
        className="text-center font-gill text-[64px] font-normal leading-[75px] tracking-[-0.04em]"
      >
        project
      </h2>
      <ul className="mt-[84px] grid grid-cols-2 gap-x-6 gap-y-[59px] sm:grid-cols-3 lg:grid-cols-5">
        {works.map((work) => (
          <li key={work.id}>
            <WorkCard work={work} />
          </li>
        ))}
      </ul>
    </section>
  );
}

// 작품 카드 (Figma 22:350 + 22:369 ~ 22:378): VHS, 장르, 연출.
function WorkCard({ work }: { work: Work }) {
  const directors = directorsOf(work);
  return (
    <Link
      href={`/works/${work.id}`}
      aria-label={`${work.title} 보기`}
      className="group block"
    >
      <div className="transition-transform duration-300 ease-out group-hover:-translate-y-1 motion-reduce:transition-none">
        <FlatTape work={work} width={292} />
      </div>
      <dl className="mt-[14.5px]">
        <div className="flex items-start justify-between gap-4 pb-px">
          <dt className="whitespace-nowrap pt-[0.5px] font-label text-[12px] leading-[normal] tracking-[-0.04em]">
            Genre
          </dt>
          <dd className="text-right font-display text-[19px] leading-[27px] tracking-[-0.04em]">
            {work.category}
          </dd>
        </div>
        <InfoRow label="directed by">
          <span className="block min-h-[81px]">
            {directors.length > 0
              ? directors.map((name) => (
                  <span key={name} className="block">
                    {name}
                  </span>
                ))
              : "—"}
          </span>
        </InfoRow>
      </dl>
    </Link>
  );
}
