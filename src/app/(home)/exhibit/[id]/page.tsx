import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import ProjectGrid from "@/components/home/ProjectGrid";
import { InfoRow } from "@/components/home/WorkInfo";
import {
  getExhibition,
  listExhibitions,
  listWorksInExhibition,
} from "@/lib/data";

export async function generateStaticParams() {
  const exhibitions = await listExhibitions();
  return exhibitions.map((exhibition) => ({ id: String(exhibition.id) }));
}

function parseId(value: string) {
  return /^\d+$/.test(value) ? Number(value) : null;
}

export async function generateMetadata(
  props: PageProps<"/exhibit/[id]">,
): Promise<Metadata> {
  const id = parseId((await props.params).id);
  const exhibition = id === null ? null : await getExhibition(id);
  if (!exhibition) return {};
  return {
    title: exhibition.title,
    description: exhibition.description || undefined,
  };
}

// 전시 상세 (Figma 애드립 / Slide 16:9 - 5): 제목, 포스터, 정보 표, 설명, 출품작 VHS 목록.
export default async function ExhibitionPage(
  props: PageProps<"/exhibit/[id]">,
) {
  const id = parseId((await props.params).id);
  const exhibition = id === null ? null : await getExhibition(id);
  if (!exhibition) notFound();

  const works = await listWorksInExhibition(exhibition.id);
  const date = exhibition.heldOn
    ? exhibition.heldOn.replaceAll("-", ".")
    : String(exhibition.year);

  return (
    <article className="flex flex-col items-center pb-[165px] pt-[114px] text-black">
      <div className="flex w-[min(608px,calc(100vw-48px))] flex-col items-center">
        <h1 className="line-clamp-2 h-[2.4em] w-full break-keep text-center font-display text-[clamp(44px,5vw,96px)] leading-[1.2] tracking-[-0.04em]">
          {exhibition.title}
        </h1>

        {/* 포스터 (Figma 22:364) */}
        <div className="relative mt-[48px] aspect-[608/815.584] w-full bg-[#d9d9d9]">
          {exhibition.posterUrl ? (
            <Image
              src={exhibition.posterUrl}
              alt={`${exhibition.title} 포스터`}
              fill
              sizes="(min-width: 656px) 608px, 100vw"
              priority
              className="object-cover"
            />
          ) : null}
        </div>

        <dl className="mt-[27px] w-full">
          <InfoRow label="projects">{exhibition.workCount}편</InfoRow>
          <InfoRow label="year" className="pb-[2px]">
            {date}
          </InfoRow>
          <InfoRow label="place">{exhibition.place || "—"}</InfoRow>
        </dl>

        {exhibition.description ? (
          <p className="mt-[94px] w-full whitespace-pre-line break-keep font-body text-[20px] font-light leading-[1.5] tracking-[-0.02em]">
            {exhibition.description}
          </p>
        ) : null}
      </div>

      {works.length > 0 ? (
        <ProjectGrid works={works} className="mt-[128px]" />
      ) : null}
    </article>
  );
}
