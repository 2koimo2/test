import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TapePlayer from "@/components/home/TapePlayer";
import { InfoRow, directorsOf } from "@/components/home/WorkInfo";
import { getWork, listWorks } from "@/lib/data";

export async function generateStaticParams() {
  const works = await listWorks();
  return works.map((work) => ({ id: String(work.id) }));
}

function parseId(value: string) {
  return /^\d+$/.test(value) ? Number(value) : null;
}

export async function generateMetadata(
  props: PageProps<"/works/[id]">,
): Promise<Metadata> {
  const id = parseId((await props.params).id);
  const work = id === null ? null : await getWork(id);
  if (!work) return {};
  return { title: work.title, description: work.summary || undefined };
}

// 작품 상세 (Figma 애드립 / Slide 16:9 - 2): 가운데 큰 제목, 정보 표, 아래 정면 VHS 테이프.
export default async function WorkPage(props: PageProps<"/works/[id]">) {
  const id = parseId((await props.params).id);
  const work = id === null ? null : await getWork(id);
  if (!work) notFound();

  const directors = directorsOf(work);

  return (
    <article className="mx-auto flex animate-[rise_0.5s_ease-out] motion-reduce:animate-none w-[min(608px,calc(100vw-48px))] flex-col items-center pb-[165px] pt-[114px] text-black">
      <h1 className="line-clamp-2 h-[2.4em] w-full break-keep text-center font-display text-[clamp(44px,5vw,96px)] leading-[1.2] tracking-[-0.04em]">
        {work.title}
      </h1>

      <dl className="mt-[49px] w-full">
        <InfoRow label="project in">{work.exhibitionTitle ?? "—"}</InfoRow>
        <InfoRow label="year" className="pb-[2px]">
          {work.year}
        </InfoRow>
        <InfoRow label="Genre" className="pb-[2px]">
          {work.category}
        </InfoRow>
        <InfoRow label="directed by">
          {/* 감독이 적어도 테이프 위치가 흔들리지 않도록 세 줄 높이를 비워 둡니다. */}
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

      <div className="mt-[147.5px] w-[min(802.77px,calc(100vw-48px))]">
        <TapePlayer work={work} />
      </div>

      {work.description ? (
        <p className="mt-[77.5px] w-full whitespace-pre-line break-keep font-body text-[20px] font-light leading-[1.5] tracking-[-0.02em]">
          {work.description}
        </p>
      ) : null}
    </article>
  );
}
