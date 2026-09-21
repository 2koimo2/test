"use client";

import Link from "next/link";
import { useState } from "react";
import type { Work } from "@/lib/types";
import { workThumbnail } from "@/lib/video";
import Thumb from "./Thumb";

const pad = (n: number) => String(n).padStart(2, "0");

// 대표 영상 쇼케이스: 한 번에 한 작품을 크게 보여주고, 목록에서 고르면 화면이 바뀝니다.
// 데스크톱은 hover/focus, 모바일은 작품별 썸네일 카드로 보여줍니다.
export default function WorkShowcase({ works }: { works: Work[] }) {
  const [active, setActive] = useState(0);
  const current = works[active];

  return (
    <section aria-labelledby="showcase-heading">
      <div className="flex items-end justify-between border-b border-line pb-4">
        <h2
          id="showcase-heading"
          className="font-mono text-xs uppercase tracking-[0.25em] text-muted"
        >
          Selected work
        </h2>
        <p
          className="hidden font-mono text-sm tabular-nums md:block"
          aria-label={`${works.length}편 중 ${active + 1}번째`}
        >
          <span className="text-accent-ink">{pad(active + 1)}</span>
          <span className="text-muted"> /{pad(works.length)}</span>
        </p>
      </div>

      <div className="mt-8 grid gap-10 md:grid-cols-12 md:gap-12">
        <ul className="md:col-span-5">
          {works.map((work, i) => {
            const isActive = i === active;
            return (
              <li key={work.id} className="border-b border-line">
                <Link
                  href={`/works/${work.id}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className="group block py-5"
                >
                  <div className="md:hidden">
                    <Thumb
                      seed={work.id}
                      imageUrl={workThumbnail(work)}
                      alt={`${work.title} 썸네일`}
                      label={work.duration}
                      playable={Boolean(work.videoUrl)}
                      sizes="100vw"
                    />
                  </div>
                  <div className="mt-4 flex items-baseline gap-4 md:mt-0">
                    <span
                      className={`font-mono text-xs tabular-nums transition-colors ${
                        isActive ? "md:text-accent-ink" : "text-muted"
                      }`}
                    >
                      {pad(i + 1)}
                    </span>
                    <span
                      className={`text-2xl font-bold tracking-tight transition-all duration-300 motion-reduce:transition-none sm:text-3xl ${
                        isActive
                          ? "md:translate-x-2 md:text-foreground"
                          : "md:text-foreground/30"
                      }`}
                    >
                      {work.title}
                    </span>
                    <span className="ml-auto text-sm text-muted">
                      {work.category}
                    </span>
                  </div>
                  {work.summary ? (
                    <p className="mt-2 text-sm text-muted md:hidden">
                      {work.summary}
                    </p>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="hidden md:col-span-7 md:block">
          <div className="sticky top-24">
            <div className="relative aspect-video w-full overflow-hidden bg-line">
              {works.map((work, i) => (
                <div
                  key={work.id}
                  aria-hidden="true"
                  className={`absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none ${
                    i === active ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <Thumb
                    seed={work.id}
                    imageUrl={workThumbnail(work)}
                    label={work.duration}
                    playable={Boolean(work.videoUrl)}
                    large
                    sizes="(min-width: 1152px) 640px, 58vw"
                    priority={i === 0}
                  />
                </div>
              ))}
              <span
                aria-hidden="true"
                className="absolute left-4 top-4 size-2.5 rounded-full bg-accent"
              />
            </div>
            <div
              aria-live="polite"
              className="mt-5 flex items-start justify-between gap-6"
            >
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
                  {current.category} · {current.year}
                </p>
                {current.summary ? (
                  <p className="mt-2 max-w-md leading-7 text-muted">
                    {current.summary}
                  </p>
                ) : null}
              </div>
              <Link
                href={`/works/${current.id}`}
                className="shrink-0 border-b border-accent pb-0.5 text-sm transition-opacity hover:opacity-60"
              >
                작품 보기 →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
