import Link from "next/link";
import WorkShowcase from "@/components/WorkShowcase";
import { getSiteSettings, listFeaturedWorks } from "@/lib/data";

export default async function Home() {
  const [featured, club] = await Promise.all([listFeaturedWorks(), getSiteSettings()]);
  // 슬로건이 마침표로 끝나면 마지막 마침표만 포인트 컬러로 칠합니다.
  const endsWithPeriod = club.tagline.endsWith(".");
  const slogan = endsWithPeriod ? club.tagline.slice(0, -1) : club.tagline;

  return (
    <div className="mx-auto w-full max-w-6xl px-6">
      <section className="pb-20 pt-20 sm:pb-28 sm:pt-28">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted">
          Video Club — Since {club.founded}
        </p>
        <h1 className="mt-6 whitespace-pre-line text-5xl font-bold leading-[1.15] tracking-tight sm:text-7xl lg:text-8xl">
          {slogan}
          {endsWithPeriod ? <span className="text-accent">.</span> : null}
        </h1>
        <div className="mt-10 flex flex-col gap-6 sm:mt-14 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-md leading-7 text-muted">{club.description}</p>
          <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-muted">
            Scroll
            <span aria-hidden="true" className="text-accent">
              ↓
            </span>
          </p>
        </div>
      </section>

      {featured.length > 0 ? <WorkShowcase works={featured} /> : null}

      <div className="mt-16 flex justify-end">
        <Link
          href="/works"
          className="group inline-flex items-center gap-3 text-xl font-medium sm:text-2xl"
        >
          전체 작품 보기
          <span
            aria-hidden="true"
            className="text-accent transition-transform group-hover:translate-x-1"
          >
            →
          </span>
        </Link>
      </div>
    </div>
  );
}
