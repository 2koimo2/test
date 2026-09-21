import type { Metadata } from "next";
import WorkCard from "@/components/WorkCard";
import { getSiteSettings, listExhibitions, listWorks } from "@/lib/data";
import type { Work } from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  const { nameKo } = await getSiteSettings();
  return { title: "작품", description: `${nameKo} 영상 동아리의 작품 모음.` };
}

type Group = {
  key: string;
  title: string;
  year?: number;
  description?: string;
  works: Work[];
};

export default async function WorksPage() {
  const [works, exhibitions] = await Promise.all([listWorks(), listExhibitions()]);

  // 전시별로 묶고, 어느 전시에도 속하지 않은 작품은 "그 외 작품"으로 모읍니다.
  const groups: Group[] = exhibitions
    .map((exhibition) => ({
      key: `e${exhibition.id}`,
      title: exhibition.title,
      year: exhibition.year,
      description: exhibition.description,
      works: works.filter((work) => work.exhibitionId === exhibition.id),
    }))
    .filter((group) => group.works.length > 0);
  const others = works.filter((work) => work.exhibitionId === null);
  if (others.length > 0) {
    groups.push({ key: "etc", title: "그 외 작품", works: others });
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-6 pt-20">
      <header className="border-b border-line pb-10">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted">
          Works
        </p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
          작품
        </h1>
        <p className="mt-4 text-muted">지금까지 만든 영상 {works.length}편.</p>
      </header>

      {groups.length === 0 ? (
        <p className="mt-16 text-muted">아직 등록된 작품이 없어요.</p>
      ) : (
        groups.map((group) => (
          <section
            key={group.key}
            id={group.key}
            aria-labelledby={`${group.key}-heading`}
            className="mt-14 scroll-mt-24"
          >
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2
                id={`${group.key}-heading`}
                className="text-xl font-medium sm:text-2xl"
              >
                {group.title}
              </h2>
              {group.year ? (
                <span className="font-mono text-xs text-accent-ink">
                  {group.year}
                </span>
              ) : null}
            </div>
            {group.description ? (
              <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
                {group.description}
              </p>
            ) : null}
            <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {group.works.map((work) => (
                <WorkCard key={work.id} work={work} />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
