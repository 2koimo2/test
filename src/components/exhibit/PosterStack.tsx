"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CornerInfo, InfoRow } from "@/components/home/WorkInfo";
import type { Exhibition } from "@/lib/types";

// 좌표는 Figma 원본 프레임(1920×1080) 기준이고, 무대를 화면 너비에 맞춰 통째로 줄입니다.
const FRAME_W = 1920;
const FRAME_H = 1080;

// 가운데 포스터 (Figma 22:258)
const POSTER_W = 608;
const POSTER_H = 815.584;
const POSTER_TOP = 189.18;
const CENTER_RIGHT = 656 + POSTER_W; // 가운데 포스터의 오른쪽 끝

// 오른쪽 카드 더미 (Figma 22:274 ~ 22:282): 포스터를 오른쪽 끝을 축으로 돌려 세운 모양.
// 첫 카드의 오른쪽 끝 위치와 카드 사이 간격, 기울기, 원근 거리는 Figma 사다리꼴에 맞춘 값입니다.
const STACK_RIGHT = 1417;
const STACK_STEP = 106.3;
const STACK_ANGLE = -58.24;
const PERSPECTIVE = 1731;
const STACK_VISIBLE = 7;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

// t = 전시 순서 - 스크롤 위치. 0이면 가운데, 1, 2, 3…이면 오른쪽 더미의 n번째.
function poseOf(t: number) {
  let right: number;
  let angle: number;
  let depth = 0;
  let opacity = 1;
  if (t < 0) {
    // 앞 전시는 왼쪽으로 밀려나며 뒤로 물러나 사라집니다.
    const k = clamp(-t, 0, 1);
    right = CENTER_RIGHT - 520 * k;
    angle = 0;
    depth = -320 * k;
    opacity = 1 - k;
  } else if (t < 1) {
    // 더미 맨 앞 카드가 펴지면서 가운데로 옵니다.
    const k = 1 - (1 - t) ** 2; // 가운데에 가까울수록 천천히
    right = lerp(CENTER_RIGHT, STACK_RIGHT, t);
    angle = STACK_ANGLE * k;
  } else {
    right = STACK_RIGHT + STACK_STEP * (t - 1);
    angle = STACK_ANGLE;
    opacity = clamp(STACK_VISIBLE + 1 - t, 0, 1);
  }
  return {
    transform: `translateX(${right - POSTER_W}px) perspective(${PERSPECTIVE}px) rotateY(${angle}deg) translateZ(${depth}px)`,
    opacity,
    zIndex: 1000 - Math.round(t * 100),
    visibility: opacity <= 0 ? ("hidden" as const) : ("visible" as const),
  };
}

function dateOf(exhibition: Exhibition) {
  return exhibition.heldOn
    ? exhibition.heldOn.replaceAll("-", ".")
    : String(exhibition.year);
}

// 전시 목록 (Figma 애드립 / Slide 16:9 - 4): 스크롤하면 오른쪽 더미의 포스터가 하나씩 가운데로 옵니다.
export default function PosterStack({
  exhibitions,
}: {
  exhibitions: Exhibition[];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [scale, setScale] = useState<number | null>(null);
  const count = exhibitions.length;

  useEffect(() => {
    const fit = () => setScale(window.innerWidth / FRAME_W);
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || count === 0) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let target = 0;
    let current = 0;
    let shown = 0;
    let frame = 0;

    const read = () => {
      const scrollable = section.offsetHeight - window.innerHeight;
      const ratio =
        scrollable > 0 ? (window.scrollY - section.offsetTop) / scrollable : 0;
      target = clamp(ratio, 0, 1) * (count - 1);
    };

    // 스크롤 값을 부드럽게 따라가면서 카드 위치를 직접 바꿉니다. (멈추면 루프도 멈춤)
    const tick = () => {
      current = reduceMotion ? target : lerp(current, target, 0.1);
      if (Math.abs(target - current) < 0.0005) current = target;

      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        const pose = poseOf(i - current);
        el.style.transform = pose.transform;
        el.style.opacity = String(pose.opacity);
        el.style.zIndex = String(pose.zIndex);
        el.style.visibility = pose.visibility;
      });

      const nextActive = clamp(Math.round(current), 0, count - 1);
      if (nextActive !== shown) {
        shown = nextActive;
        setActive(nextActive);
      }
      frame = current === target ? 0 : requestAnimationFrame(tick);
    };

    const onScroll = () => {
      read();
      if (!frame) frame = requestAnimationFrame(tick);
    };

    // 처음(또는 화면 크기가 바뀐 뒤)에는 현재 스크롤 위치에서 바로 시작합니다.
    read();
    current = target;
    frame = requestAnimationFrame(tick);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [count, scale]);

  // 더미의 카드를 누르면 그 전시가 가운데로 오도록 스크롤합니다.
  const scrollToExhibition = (index: number) => {
    const section = sectionRef.current;
    if (!section || count < 2) return;
    const scrollable = section.offsetHeight - window.innerHeight;
    window.scrollTo({
      top: section.offsetTop + (index / (count - 1)) * scrollable,
      behavior: "smooth",
    });
  };

  const current = exhibitions[active];

  return (
    <section
      ref={sectionRef}
      aria-label="전시 목록"
      // 전시 하나당 화면 높이 80%만큼 스크롤합니다.
      style={{ height: `calc(100svh + ${Math.max(0, count - 1) * 80}svh)` }}
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        {current ? (
          <CornerInfo key={current.id} title={current.title}>
            <InfoRow label="projects">{current.workCount}편</InfoRow>
            <InfoRow label="year">{dateOf(current)}</InfoRow>
            <InfoRow label="place">{current.place || "—"}</InfoRow>
          </CornerInfo>
        ) : (
          <p className="absolute left-6 top-[60px] font-display text-[19px] tracking-[-0.04em] lg:top-[10px]">
            아직 등록된 전시가 없어요.
          </p>
        )}

        {/* 좁은 화면에서는 전시 정보 아래로 내려서 겹치지 않게 합니다. */}
        <div className="absolute inset-x-0 bottom-0 top-[200px] lg:top-0">
          {scale !== null ? (
            <div
              className="absolute left-0 top-0 origin-top-left animate-[rise_0.8s_ease-out] motion-reduce:animate-none"
              style={{
                width: FRAME_W,
                height: FRAME_H,
                transform: `scale(${scale})`,
              }}
            >
              {exhibitions.map((exhibition, i) => {
                const isActive = i === active;
                return (
                  <Link
                    key={exhibition.id}
                    ref={(el) => {
                      cardRefs.current[i] = el;
                    }}
                    href={`/exhibit/${exhibition.id}`}
                    aria-label={`${exhibition.title} 보기`}
                    aria-hidden={!isActive}
                    tabIndex={isActive ? 0 : -1}
                    onClick={(e) => {
                      if (!isActive) {
                        e.preventDefault();
                        scrollToExhibition(i);
                      }
                    }}
                    className="absolute left-0 block origin-right overflow-hidden bg-[#d9d9d9]"
                    style={{
                      top: POSTER_TOP,
                      width: POSTER_W,
                      height: POSTER_H,
                      ...poseOf(i),
                    }}
                  >
                    {exhibition.posterUrl ? (
                      <Image
                        src={exhibition.posterUrl}
                        alt=""
                        fill
                        sizes="608px"
                        priority={i < 2}
                        className="object-cover"
                      />
                    ) : null}
                  </Link>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
