"use client";

import Image from "next/image";
import { useState } from "react";
import { secondaryButtonClass } from "./fields";

const MAX_BYTES = 5 * 1024 * 1024;

// 이미지를 고르면 바로 업로드하고, 결과 주소를 숨은 입력(name)에 담아 폼과 함께 저장합니다.
export default function ImageField({
  name,
  defaultValue,
  aspect = "aspect-video",
}: {
  name: string;
  defaultValue?: string;
  aspect?: string;
}) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File) {
    if (file.size > MAX_BYTES) {
      setError("5MB 이하 이미지만 올릴 수 있어요.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const body = new FormData();
      body.set("file", file);
      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body,
      });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url)
        throw new Error(data.error ?? "업로드에 실패했어요.");
      setUrl(data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "업로드에 실패했어요.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-start gap-4">
      <input type="hidden" name={name} value={url} />
      <div
        className={`relative w-48 shrink-0 overflow-hidden border-[0.5px] border-black bg-[#d9d9d9] ${aspect}`}
      >
        {url ? (
          <Image
            src={url}
            alt="업로드한 이미지 미리보기"
            fill
            sizes="192px"
            className="object-cover"
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-xs text-black/55">
            이미지 없음
          </span>
        )}
      </div>
      <div className="flex flex-col items-start gap-2">
        <label className={`${secondaryButtonClass} cursor-pointer`}>
          {busy ? "올리는 중…" : url ? "이미지 바꾸기" : "이미지 올리기"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
            disabled={busy}
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void upload(file);
            }}
          />
        </label>
        {url ? (
          <button
            type="button"
            onClick={() => setUrl("")}
            className="text-sm text-black/55 transition-colors hover:text-accent-ink"
          >
            이미지 제거
          </button>
        ) : null}
        <p className="text-xs text-black/55">JPG·PNG·WebP·AVIF·GIF, 5MB 이하</p>
        {error ? (
          <p role="alert" className="text-xs text-accent-ink">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
