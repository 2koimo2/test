import Image from "next/image";
import { tonesFor } from "@/lib/tones";
import type { Work } from "@/lib/types";
import { workThumbnail } from "@/lib/video";

// ADLIB VHS.html의 테이프를 옮겨 온 3D 오브젝트.
// 기준 크기 W=380 H=218 D=52 (텍스처는 2배 해상도), 바깥에서 scale로 키웁니다.
export const TAPE_W = 380;
export const TAPE_H = 218;
const D = 52;
// 앞면 모서리 반지름 (위 11px, 아래 10px)
const R_TOP = 11;
const R_BOTTOM = 10;
const SEGMENTS = 4; // 모서리 하나를 몇 개의 띠로 나눌지

// 모서리마다 호의 중심에서 바깥쪽을 향하는 띠들의 위치를 미리 계산해 둡니다.
const CORNER_STRIPS = [
  [1, -1],
  [-1, -1],
  [1, 1],
  [-1, 1],
].flatMap(([sx, sy]) => {
  const r = sy < 0 ? R_TOP : R_BOTTOM;
  const cx = sx * (TAPE_W / 2 - r);
  const cy = sy * (TAPE_H / 2 - r);
  // 화면 좌표(아래가 +y) 기준 각도: 가로 방향에서 세로 방향까지 90도
  const from = sx > 0 ? 0 : 180;
  const to = sy < 0 ? (sx > 0 ? -90 : 270) : 90;
  const step = (to - from) / SEGMENTS;
  const half = ((Math.abs(step) / 2) * Math.PI) / 180;
  return Array.from({ length: SEGMENTS }, (_, k) => ({
    key: `${sx}${sy}${k}`,
    // 이음새가 비치지 않도록 살짝 겹치게 합니다.
    length: 2 * r * Math.sin(half) + 0.6,
    transform: `translate(${cx}px, ${cy}px) rotateZ(${from + step * (k + 0.5)}deg) translateX(${r * Math.cos(half)}px) rotateY(90deg)`,
  }));
});

const face =
  "absolute overflow-hidden bg-no-repeat [backface-visibility:hidden] [background-size:100%_100%]";

// 앞면 가운데 라벨(주황·파랑·흰색 스티커) 자리. 텍스처 기준 위치입니다.
const SCREEN = { left: 107.5, top: 64.5, width: 164.5, height: 101.5 };

// 등면(spine.jpg) 라벨에서 제목을 적을 빈 칸. 텍스처 가로 1073px 중 305~820px 구간입니다.
const SPINE_LABEL = {
  left: (305 / 1073) * TAPE_W,
  width: ((820 - 305) / 1073) * TAPE_W,
};

// 라벨 자리에 영상 썸네일을 끼웁니다. 썸네일이 없으면 작품별 색 + 제목으로 채웁니다.
// 뒤는 검은색으로 깔고 바깥 테두리도 검게 둘러서, 텍스처의 주황·파랑 스티커가 가장자리로 비치지 않게 합니다.
function TapeScreen({ work }: { work: Work }) {
  const thumbnail = workThumbnail(work);
  const [from, to] = tonesFor(work.id);
  return (
    <div
      className="absolute overflow-hidden rounded-[3px] bg-black shadow-[0_0_0_2px_#000]"
      style={{
        ...SCREEN,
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
          sizes="480px"
          className="object-cover"
        />
      ) : (
        <p className="flex h-full items-center justify-center break-keep px-3 text-center font-display text-[15px] leading-tight text-black/70">
          {work.title}
        </p>
      )}
      {/* 라벨 홈에 끼운 느낌이 나도록 안쪽 그림자를 겹칩니다. */}
      <div className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_1px_3px_rgb(0_0_0/0.45)]" />
    </div>
  );
}

export default function VhsTape({ work }: { work: Work }) {
  return (
    <div className="relative [transform-style:preserve-3d]">
      {/* 앞면 + 라벨 */}
      <div
        className={`${face} rounded-[11px_11px_10px_10px]`}
        style={{
          width: TAPE_W,
          height: TAPE_H,
          left: -TAPE_W / 2,
          top: -TAPE_H / 2,
          transform: `translateZ(${D / 2}px)`,
          backgroundImage: "url(/home/vhs/front.jpg)",
          backgroundSize: "102% 100%",
          backgroundPosition: "-4px 0",
        }}
      >
        <TapeScreen work={work} />
        <div className="vhs-sheen absolute inset-0 rounded-[inherit]" />
      </div>

      {/* 뒷면 */}
      <div
        className={`${face} rounded-[11px_11px_10px_10px]`}
        style={{
          width: TAPE_W,
          height: TAPE_H,
          left: -TAPE_W / 2,
          top: -TAPE_H / 2,
          transform: `rotateY(180deg) translateZ(${D / 2}px)`,
          backgroundImage: "url(/home/vhs/back.jpg)",
        }}
      />

      {/* 왼쪽 · 오른쪽 옆면 — 앞면의 둥근 모서리만큼 위아래를 줄여서 모서리 밖으로 삐져나오지 않게 합니다. */}
      {(["left", "right"] as const).map((side) => (
        <div
          key={side}
          className={face}
          style={{
            width: D,
            height: TAPE_H - R_TOP - R_BOTTOM,
            left: -D / 2,
            top: -TAPE_H / 2 + R_TOP,
            transform: `rotateY(${side === "left" ? -90 : 90}deg) translateZ(${TAPE_W / 2}px)`,
            backgroundImage: `url(/home/vhs/${side}.jpg)`,
            backgroundSize: `100% ${TAPE_H}px`,
            backgroundPosition: `0 ${-R_TOP}px`,
          }}
        />
      ))}

      {/* 윗면 · 아랫면 — 마찬가지로 좌우를 모서리 반지름만큼 줄입니다.
          아랫면은 제목 라벨을 붙인 등면(spine)이라, 투입구에 넣을 때 마지막까지 보입니다. */}
      {(["top", "bottom"] as const).map((side) => {
        const r = side === "top" ? R_TOP : R_BOTTOM;
        return (
          <div
            key={side}
            className={face}
            style={{
              width: TAPE_W - r * 2,
              height: D,
              left: -TAPE_W / 2 + r,
              top: -D / 2,
              transform: `rotateX(${side === "top" ? 90 : -90}deg) translateZ(${TAPE_H / 2}px)`,
              backgroundImage: `url(/home/vhs/${side === "top" ? "top" : "spine"}.jpg)`,
              backgroundSize: `${TAPE_W}px 100%`,
              backgroundPosition: `${-r}px 0`,
            }}
          >
            {side === "bottom" ? (
              // 라벨의 빈 칸(줄무늬와 인쇄 글씨 사이)에 제목을 적습니다.
              <p
                className="absolute flex items-center justify-center truncate font-display text-[15px] leading-none tracking-[-0.02em] text-[#1d1d1f]"
                style={{
                  left: SPINE_LABEL.left - r,
                  width: SPINE_LABEL.width,
                  top: "12%",
                  bottom: "12%",
                  // 작게 비스듬히 보이는 라벨이라 제목 서체 기본(0.032em)보다 더 굵게 칠합니다.
                  WebkitTextStroke: "0.06em currentColor",
                }}
              >
                <span className="truncate">{work.title}</span>
              </p>
            ) : null}
          </div>
        );
      })}

      {/* 네 모서리의 곡면 — 얇은 띠를 호를 따라 이어 붙여 둥근 옆면을 만듭니다. */}
      {CORNER_STRIPS.map((strip) => (
        <div
          key={strip.key}
          className="absolute bg-[#3c3e43] [backface-visibility:hidden]"
          style={{
            width: D,
            height: strip.length,
            left: -D / 2,
            top: -strip.length / 2,
            transform: strip.transform,
          }}
        />
      ))}
    </div>
  );
}
