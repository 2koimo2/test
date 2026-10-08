"use client";

import { useState } from "react";
import { parseVideoUrl } from "@/lib/video";
import { inputClass } from "./fields";

// 유튜브 링크를 붙여 넣으면 바로 알아보고, 사이트에서 재생될 영상을 미리 보여 줍니다.
export default function VideoField({
  name,
  defaultValue,
}: {
  name: string;
  defaultValue?: string;
}) {
  const [value, setValue] = useState(defaultValue ?? "");
  const trimmed = value.trim();
  const video = parseVideoUrl(trimmed);

  return (
    <div className="space-y-3">
      <input
        id={name}
        name={name}
        type="url"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="https://www.youtube.com/watch?v=…"
        aria-describedby={`${name}-status`}
        aria-invalid={trimmed !== "" && !video}
        className={inputClass}
      />

      <p id={`${name}-status`} className="text-xs" aria-live="polite">
        {trimmed === "" ? (
          <span className="text-black/55">
            비워 두면 작품 페이지에서 &ldquo;영상을 준비하고 있어요&rdquo;라고
            보여요.
          </span>
        ) : video ? (
          <span>
            {video.provider === "youtube" ? "YouTube" : "Vimeo"} 영상으로
            연결돼요. 아래 미리보기가 사이트 테이프를 눌렀을 때 재생될
            영상이에요.
          </span>
        ) : (
          <span className="text-accent-ink">
            알아볼 수 없는 주소예요. YouTube 영상 주소(youtube.com/watch?v=…,
            youtu.be/…)를 붙여 넣어 주세요.
          </span>
        )}
      </p>

      {video ? (
        <div className="aspect-video w-full max-w-md bg-black">
          <iframe
            key={video.embedUrl}
            src={video.embedUrl}
            title="영상 미리보기"
            className="size-full"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            loading="lazy"
          />
        </div>
      ) : null}
    </div>
  );
}
