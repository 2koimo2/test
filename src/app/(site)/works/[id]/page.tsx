import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Thumb from "@/components/Thumb";
import { getWork, listWorks } from "@/lib/data";
import { parseVideoUrl, workThumbnail } from "@/lib/video";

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

export default async function WorkPage(props: PageProps<"/works/[id]">) {
  const id = parseId((await props.params).id);
  const work = id === null ? null : await getWork(id);
  if (!work) notFound();

  const all = await listWorks();
  const index = all.findIndex((w) => w.id === work.id);
  const prev = all[index - 1];
  const next = all[index + 1];
  const video = parseVideoUrl(work.videoUrl);

  return (
    <div className="mx-auto w-full max-w-6xl px-6 pt-12">
      <Link
        href="/works"
        className="text-sm text-muted transition-colors hover:text-foreground"
      >
        ← 작품 목록
      </Link>

      <div className="mt-6">
        {video ? (
          <div className="aspect-video w-full bg-black">
            <iframe
              src={video.embedUrl}
              title={`${work.title} 영상`}
              className="size-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              loading="lazy"
            />
          </div>
        ) : (
          <>
            <Thumb
              seed={work.id}
              imageUrl={workThumbnail(work)}
              alt={`${work.title} 썸네일`}
              label={work.duration}
              large
              sizes="(min-width: 1152px) 1104px, 100vw"
              priority
            />
            <p className="mt-2 text-xs text-muted">영상을 준비하고 있어요.</p>
          </>
        )}
      </div>

      <div className="mt-10 grid gap-10 md:grid-cols-[2fr_1fr]">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted">
            {work.category} · {work.year}
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
            {work.title}
          </h1>
          {work.exhibitionId !== null && work.exhibitionTitle ? (
            <p className="mt-4 text-sm">
              <Link
                href={`/works#e${work.exhibitionId}`}
                className="border-b border-accent pb-0.5 transition-opacity hover:opacity-60"
              >
                {work.exhibitionTitle}
              </Link>
              <span className="text-muted"> 출품작</span>
            </p>
          ) : null}
          {work.description ? (
            <p className="mt-6 max-w-xl whitespace-pre-line leading-7 text-muted">
              {work.description}
            </p>
          ) : null}
        </div>

        <dl className="self-start border-t border-line text-sm">
          {work.duration ? <Row label="러닝타임" value={work.duration} /> : null}
          {work.credits.map((credit, i) => (
            <Row key={`${credit.role}-${credit.name}-${i}`} label={credit.role} value={credit.name} />
          ))}
        </dl>
      </div>

      <nav
        aria-label="다른 작품"
        className="mt-20 grid grid-cols-2 border-t border-line text-sm"
      >
        {prev ? (
          <Link
            href={`/works/${prev.id}`}
            className="py-6 pr-4 transition-opacity hover:opacity-60"
          >
            <span className="text-muted">← 이전 작품</span>
            <span className="mt-1 block text-base font-medium">{prev.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/works/${next.id}`}
            className="py-6 pl-4 text-right transition-opacity hover:opacity-60"
          >
            <span className="text-muted">다음 작품 →</span>
            <span className="mt-1 block text-base font-medium">{next.title}</span>
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-line py-3">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right">{value}</dd>
    </div>
  );
}
