"use client";

import { useRef, useState } from "react";
import type { Work } from "@/lib/types";
import { parseVideoUrl } from "@/lib/video";
import FlatTape from "./FlatTape";

// 작품 상세 하단의 정면 VHS 테이프 (Figma 14:131).
// 라벨 자리에 썸네일을 끼우고, 테이프를 누르면 영상을 재생합니다. (영상이 없으면 준비 중 안내)
export default function TapePlayer({ work }: { work: Work }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  // 열려 있을 때만 iframe을 두어서, 닫으면 재생도 함께 멈춥니다.
  const [playing, setPlaying] = useState(false);
  const video = parseVideoUrl(work.videoUrl);

  const tape = (
    <FlatTape work={work} priority>
      {/* 마우스를 올리면 썸네일 위에 검은 막이 깔리고 (Figma 21:220) */}
      <div className="pointer-events-none absolute left-[29.43%] top-[30.56%] h-[45.18%] w-[41.44%] rounded-[11px] bg-black/[0.74] opacity-0 mix-blend-multiply transition-opacity duration-300 ease-out group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none" />
      {/* 재생 버튼이 살짝 작은 크기에서 튀어 오르듯 나타납니다. (Figma 21:221) */}
      <div className="pointer-events-none absolute left-[29.43%] top-[30.56%] flex h-[45.18%] w-[41.44%] items-center justify-center">
        <div className="relative aspect-square w-[15.53%] rotate-90 scale-50 opacity-0 transition-[opacity,scale] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-100 group-hover:opacity-100 group-hover:delay-75 group-focus-visible:scale-100 group-focus-visible:opacity-100 group-active:scale-90 motion-reduce:scale-100 motion-reduce:transition-none">
          <span className="absolute inset-[5.81%_10.94%_25%_10.94%]">
            {/* eslint-disable-next-line @next/next/no-img-element -- 칸에 맞춰 늘어나는 아이콘 SVG */}
            <img
              src="/home/play.svg"
              alt=""
              width={40.3439}
              height={35.7349}
              className="block size-full max-w-none"
            />
          </span>
        </div>
      </div>
    </FlatTape>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setPlaying(true);
          dialogRef.current?.showModal();
        }}
        aria-label={
          video ? `${work.title} 영상 재생` : `${work.title} 영상 (준비 중)`
        }
        className="group block w-full cursor-pointer"
      >
        {tape}
      </button>

      <dialog
        ref={dialogRef}
        aria-label={`${work.title} 영상`}
        onClose={() => setPlaying(false)}
        // 바깥(배경)을 누르면 닫습니다.
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        className="m-auto w-[min(1280px,calc(100vw-32px))] bg-transparent p-0 backdrop:bg-black/80"
      >
        <form method="dialog" className="mb-3 flex justify-end">
          <button
            type="submit"
            className="font-gill text-[19px] font-light text-white hover:opacity-60"
          >
            close
          </button>
        </form>
        <div className="aspect-video w-full bg-black">
          {!video ? (
            <p className="flex h-full items-center justify-center font-display text-[19px] text-white/80">
              영상을 준비하고 있어요.
            </p>
          ) : playing ? (
            <iframe
              src={withAutoplay(video.embedUrl)}
              title={`${work.title} 영상`}
              className="size-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : null}
        </div>
      </dialog>
    </>
  );
}

// Vimeo 주소에는 이미 ?h= 가 붙어 있을 수 있어서 URL로 다룹니다.
function withAutoplay(embedUrl: string) {
  const url = new URL(embedUrl);
  url.searchParams.set("autoplay", "1");
  return url.toString();
}
