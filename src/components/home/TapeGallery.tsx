"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Work } from "@/lib/types";
import VhsSlot, { WELL_D } from "./VhsSlot";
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

// 테이프를 넣는 모션: 화면 가운데에 투입구가 열리고, 살짝 내려다보는 각도로 테이프를 밀어 넣습니다.
const VIEW_X = -18; // 음수일수록 위에서 내려다봅니다.
const INSERT_SCALE = 1.3; // 투입구에 맞춘 테이프 크기
const TAPE_DEPTH = (218 / 2) * INSERT_SCALE; // 눕힌 테이프의 앞뒤 길이 절반

// 투입구 입구 중심이 (x, y)일 때의 기준 변환
// 투입구는 화면 안쪽(SLOT_Z)에 둬서, 처음 자리의 테이프가 종이판에 파묻히지 않게 합니다.
const SLOT_Z = -250;
const slotBase = (x: number, y: number) =>
  `translate3d(${x}px, ${y}px, ${SLOT_Z}px) rotateX(${VIEW_X}deg)`;

// 투입구 기준 좌표 (y, z)에 테이프를 놓습니다. rx=90이면 앞면(라벨)이 위를 보도록 눕습니다.
function insertPose(base: string, y: number, z: number, rx: number) {
  return `${base} translate3d(0px, ${y}px, ${z}px) rotateX(${rx}deg) scale3d(${INSERT_SCALE}, ${INSERT_SCALE}, ${INSERT_SCALE})`;
}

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
  const stageRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  // 테이프를 넣는 동안에는 스크롤·기울기 애니메이션이 테이프를 건드리지 않게 합니다.
  const insertingRef = useRef(false);
  const [inserting, setInserting] = useState<number | null>(null);
  const router = useRouter();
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
      if (insertingRef.current) {
        frame = requestAnimationFrame(tick);
        return;
      }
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

  // 가운데 테이프를 누르면: 화면 가운데에 투입구가 열리고, 테이프가 눕혀져 들어간 뒤 작품 페이지로 넘어갑니다.
  useEffect(() => {
    if (inserting === null) return;
    const tape = tapeRefs.current[inserting];
    const stage = stageRef.current;
    const slot = slotRef.current;
    const flap = slot?.querySelector<HTMLElement>("[data-flap]");
    if (!tape || !stage || !slot || !flap) return;

    // 화면 가운데를 무대 좌표로 바꿉니다. (무대는 3D 자식 때문에 크기가 부풀 수 있어서, 변형 없는 바깥 틀로 잽니다.)
    const rect = (stage.parentElement?.parentElement ?? stage).getBoundingClientRect();
    const k = window.innerWidth / FRAME_W;
    const base = slotBase(
      (window.innerWidth / 2 - rect.left) / k,
      (window.innerHeight / 2 - rect.top) / k,
    );
    const closed = `${base} scale3d(0.4, 0, 1)`;
    const ease = "cubic-bezier(0.65, 0, 0.35, 1)";
    const tapeDelay = 250;
    const tapeDuration = 1500;
    const touch = 0.72; // 테이프 끝이 덮개에 닿는 시점
    const flapOpen = `${flap.style.transform} rotateX(-80deg)`;
    const animations: Animation[] = [];

    // 다른 테이프는 사라집니다.
    tapeRefs.current.forEach((el, i) => {
      if (el && i !== inserting) {
        animations.push(
          el.animate([{ opacity: 0 }], { duration: 300, fill: "forwards" }),
        );
      }
    });

    // 투입구가 가는 틈에서 벌어지듯 열립니다.
    animations.push(
      slot.animate([{ transform: closed }, { transform: base }], {
        duration: 450,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        fill: "forwards",
      }),
    );

    // 테이프: 들어 올리며 눕히고 → 투입구 앞에 맞춘 뒤 → 쑥 밀려 들어갑니다.
    animations.push(
      tape.animate(
        [
          { transform: tape.style.transform, offset: 0 },
          {
            transform: insertPose(base, -150, TAPE_DEPTH + 220, 60),
            offset: 0.38,
            easing: ease,
          },
          {
            transform: insertPose(base, 0, TAPE_DEPTH + 60, 90),
            offset: 0.6,
            easing: "ease-out",
          },
          {
            transform: insertPose(base, 0, TAPE_DEPTH + 6, 90),
            offset: touch,
            easing: "cubic-bezier(0.5, 0, 0.2, 1)",
          },
          // 통로 끝판보다 깊이 들어가 완전히 가려집니다.
          {
            transform: insertPose(base, 0, -WELL_D - TAPE_DEPTH - 10, 90),
            offset: 1,
          },
        ],
        {
          duration: tapeDuration,
          delay: tapeDelay,
          easing: "linear",
          fill: "forwards",
        },
      ),
    );

    // 테이프가 닿으면 덮개가 안쪽으로 젖혀지고, 다 들어가면 다시 닫힙니다.
    animations.push(
      flap.animate(
        [{ transform: flap.style.transform }, { transform: flapOpen }],
        {
          duration: 260,
          delay: tapeDelay + tapeDuration * touch,
          easing: "ease-out",
          fill: "forwards",
        },
      ),
      flap.animate(
        [{ transform: flapOpen }, { transform: flap.style.transform }],
        {
          duration: 220,
          delay: tapeDelay + tapeDuration + 40,
          easing: "ease-in",
          fill: "forwards",
        },
      ),
    );

    // 테이프가 덮개에 닿을 때부터 화면 전체가 서서히 사라지고, 다 사라지면 작품 페이지로 넘어갑니다.
    const sticky = stickyRef.current;
    if (sticky) {
      animations.push(
        sticky.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: tapeDuration * (1 - touch) + 400,
          delay: tapeDelay + tapeDuration * touch,
          easing: "ease-in",
          fill: "forwards",
        }),
      );
    }

    const href = tape.getAttribute("href");
    Promise.all(animations.map((a) => a.finished))
      .then(() => {
        if (href) router.push(href);
      })
      .catch(() => {});

    return () => {
      animations.forEach((a) => a.cancel());
    };
  }, [inserting, router]);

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
                ref={stageRef}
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
                          return;
                        }
                        // 새 탭으로 열기 등은 그대로 두고, 모션을 줄이는 설정이면 바로 넘어갑니다.
                        const modified =
                          e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;
                        if (
                          modified ||
                          window.matchMedia("(prefers-reduced-motion: reduce)")
                            .matches
                        ) {
                          return;
                        }
                        e.preventDefault();
                        if (insertingRef.current) return;
                        insertingRef.current = true;
                        setInserting(i);
                      }}
                      className="absolute left-0 top-0 block [transform-style:preserve-3d]"
                      style={pose}
                    >
                      <VhsTape work={work} />
                    </Link>
                  );
                })}

                {inserting !== null ? (
                  <div
                    ref={slotRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 top-0 [transform-style:preserve-3d]"
                    style={{ transform: "scale3d(0, 0, 1)" }}
                  >
                    <VhsSlot paperScale={scale} />
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
