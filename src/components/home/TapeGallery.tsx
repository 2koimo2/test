"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Work } from "@/lib/types";
import VhsTape from "./VhsTape";
import WorkInfo from "./WorkInfo";

// 모든 좌표는 Figma 원본 프레임(1920×1080) 기준이고, 무대를 화면 너비에 맞춰 통째로 줄입니다.
const FRAME_W = 1920;
const FRAME_H = 1080;

// 가운데 테이프의 중심 (Figma 8:60 회색 박스의 중심)
const CX = 937;
const CY = 595;
const STEP = 1150; // 다음 테이프까지의 가로 거리
const SCALE = 2.6; // 380px 테이프 → 회색 박스 크기

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// t = 작품 순서 - 스크롤 위치. 0이면 가운데, 1이면 오른쪽 위에서 대기 중.
// 오른쪽 위에서 활처럼 휘며 내려와 가운데를 지나 왼쪽 아래로 빠져나가는 곡선입니다.
function poseOf(t: number, tiltX = 0, tiltY = 0) {
  const x = CX + STEP * t;
  const y = CY - 163 * t + 90 * t * (t - 1);
  const z = 140 * t * t;
  const focus = Math.max(0, 1 - Math.abs(t)); // 가운데일수록 1
  const rotY = -14 - 26 * t + tiltY * focus;
  const rotX = 8 - 4 * t + tiltX * focus;
  const rotZ = -3 - 3 * t;
  const opacity = Math.max(0, Math.min(1, 2.2 - Math.abs(t)));
  return {
    transform: `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg) scale3d(${SCALE}, ${SCALE}, ${SCALE})`,
    opacity,
    visibility: Math.abs(t) > 2.2 ? ("hidden" as const) : ("visible" as const),
  };
}

// 메인 페이지 작품 목록: 세로로 스크롤하면 VHS 테이프가 곡선을 그리며 오른쪽에서 왼쪽으로 넘어갑니다.
export default function TapeGallery({ works }: { works: Work[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const tapeRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [scale, setScale] = useState<number | null>(null);
  const count = works.length;

  // 무대 배율: 화면 너비 / 1920
  useEffect(() => {
    const fit = () => setScale(window.innerWidth / FRAME_W);
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const sticky = stickyRef.current;
    if (!section || !sticky || count === 0) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let target = 0;
    let current = 0;
    let shown = 0;
    // 마우스 위치에 따른 기울기 (원본 파일의 회전 인터랙션을 약하게)
    let pointerX = 0;
    let pointerY = 0;
    let tiltX = 0;
    let tiltY = 0;
    let frame = 0;

    const read = () => {
      const scrollable = section.offsetHeight - window.innerHeight;
      const ratio =
        scrollable > 0 ? (window.scrollY - section.offsetTop) / scrollable : 0;
      target = Math.max(0, Math.min(1, ratio)) * (count - 1);
    };

    const tick = (time: number) => {
      current = reduceMotion ? target : lerp(current, target, 0.08);
      if (Math.abs(target - current) < 0.0005) current = target;

      // 가만히 있을 때도 원본처럼 천천히 숨 쉬듯 흔들립니다.
      const idle = reduceMotion ? 0 : time / 1000;
      tiltX = lerp(tiltX, pointerY * 8 + Math.sin(idle * 0.6) * 1.5, 0.07);
      tiltY = lerp(tiltY, -pointerX * 10 + Math.sin(idle * 0.8) * 2.5, 0.07);

      tapeRefs.current.forEach((el, i) => {
        if (!el) return;
        const pose = poseOf(i - current, tiltX, tiltY);
        el.style.transform = pose.transform;
        el.style.opacity = String(pose.opacity);
        el.style.visibility = pose.visibility;
      });

      const nextActive = Math.min(count - 1, Math.max(0, Math.round(current)));
      if (nextActive !== shown) {
        shown = nextActive;
        setActive(nextActive);
      }
      frame = requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerX = e.clientX / window.innerWidth - 0.5;
      pointerY = e.clientY / window.innerHeight - 0.5;
      sticky.style.setProperty("--sp", `${(pointerX + 0.5) * 180}%`);
    };
    const onPointerLeave = () => {
      pointerX = 0;
      pointerY = 0;
    };

    read();
    frame = requestAnimationFrame(tick);
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    sticky.addEventListener("pointermove", onPointerMove);
    sticky.addEventListener("pointerleave", onPointerLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
      sticky.removeEventListener("pointermove", onPointerMove);
      sticky.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [count]);

  // 옆에 있는 테이프를 누르면 그 테이프가 가운데로 오도록 스크롤합니다.
  const scrollToWork = (index: number) => {
    const section = sectionRef.current;
    if (!section || count < 2) return;
    const scrollable = section.offsetHeight - window.innerHeight;
    window.scrollTo({
      top: section.offsetTop + (index / (count - 1)) * scrollable,
      behavior: "smooth",
    });
  };

  return (
    <section
      ref={sectionRef}
      aria-label="작품 목록"
      // 작품 하나당 화면 높이 80%만큼 스크롤합니다.
      style={{ height: `calc(100svh + ${Math.max(0, count - 1) * 80}svh)` }}
    >
      <div ref={stickyRef} className="sticky top-0 h-svh overflow-hidden">
        <WorkInfo work={works[active]} />

        {/* 좁은 화면에서는 작품 정보 아래로 내려서 겹치지 않게 합니다. */}
        <div className="absolute inset-x-0 bottom-0 top-[260px] lg:top-0">
          {scale !== null ? (
            <div className="animate-[tape-in_1s_cubic-bezier(0.16,1,0.3,1)] motion-reduce:animate-none">
              <div
                className="absolute left-0 top-0 origin-top-left [perspective:1800px] [transform-style:preserve-3d]"
                style={{
                  width: FRAME_W,
                  height: FRAME_H,
                  transform: `scale(${scale})`,
                }}
              >
                {works.map((work, i) => {
                  const pose = poseOf(i);
                  const isActive = i === active;
                  return (
                    <Link
                      key={work.id}
                      ref={(el) => {
                        tapeRefs.current[i] = el;
                      }}
                      href={`/works/${work.id}`}
                      aria-label={`${work.title} 보기`}
                      aria-hidden={!isActive}
                      tabIndex={isActive ? 0 : -1}
                      onClick={(e) => {
                        if (!isActive) {
                          e.preventDefault();
                          scrollToWork(i);
                        }
                      }}
                      className="absolute left-0 top-0 block [transform-style:preserve-3d]"
                      style={pose}
                    >
                      <VhsTape work={work} />
                    </Link>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
