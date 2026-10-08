import Image from "next/image";
import { tonesFor } from "@/lib/tones";
import type { Work } from "@/lib/types";
import { workThumbnail } from "@/lib/video";

// 정면 VHS 테이프 (Figma 14:131 — 원본 이미지를 잘라 쓴 위치 그대로).
// 라벨 자리에 썸네일을 끼우고, 위에 겹칠 요소(재생 버튼 등)는 children으로 받습니다.
// width는 화면에 보이는 대략적인 너비(px)로, 이미지 크기 선택에만 씁니다.
export default function FlatTape({
  work,
  width = 803,
  priority = false,
  children,
}: {
  work: Work;
  width?: number;
  priority?: boolean;
  children?: React.ReactNode;
}) {
  const thumbnail = workThumbnail(work);
  const [from, to] = tonesFor(work.id);

  return (
    <div className="relative aspect-[802.77/437.3] w-full overflow-hidden">
      {/* Figma에서 원본 이미지를 잘라 쓴 위치 그대로 */}
      <div className="absolute left-[-14.63%] top-[-19.95%] h-[270.44%] w-[263.95%]">
        <Image
          src="/home/vhs-flat.png"
          alt=""
          fill
          sizes={`${Math.round(width * 2.64)}px`}
          priority={priority}
          className="max-w-none"
        />
      </div>

      {/* 라벨 자리 썸네일 — 뒤와 바깥 테두리를 검게 해서 원본 스티커 색이 비치지 않게 합니다. */}
      <div
        className="absolute left-[29.5%] top-[30.94%] h-[44.36%] w-[41.05%] overflow-hidden rounded-[6px] bg-black shadow-[0_0_0_4px_#000]"
        style={{
          backgroundImage: thumbnail
            ? undefined
            : `linear-gradient(135deg, ${from}, ${to})`,
        }}
      >
        {thumbnail ? (
          <Image
            src={thumbnail}
            alt=""
            fill
            sizes={`${Math.round(width * 0.42)}px`}
            className="object-cover"
          />
        ) : (
          <p
            className="flex h-full items-center justify-center break-keep px-[6%] text-center font-display leading-tight text-black/70"
            style={{ fontSize: Math.max(10, Math.round(width * 0.035)) }}
          >
            {work.title}
          </p>
        )}
        <div className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_2px_6px_rgb(0_0_0/0.45)]" />
      </div>

      {children}
    </div>
  );
}
