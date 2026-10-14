// 메인 페이지에서 테이프를 누르면 화면 가운데 종이 바탕에 열리는 VHS 투입구.
// 플레이어 몸체 없이 구멍(안쪽 통로 + 덮개)만 있고, 테이프는 통로 끝판 너머로 들어가며 가려집니다.
// 좌표는 투입구 입구 중심 기준이고, TapeGallery의 무대(1920×1080) 안에 놓입니다.
export const SLOT_W = 580;
export const SLOT_H = 86;
// 안쪽 통로 깊이 (덮개가 안으로 젖혀질 공간)
export const WELL_D = 120;

const top = -SLOT_H / 2;
const bottom = SLOT_H / 2;

// 구멍 둘레의 종이판. 가장자리는 바탕 종이에 스며들도록 흐리게 지웁니다.
const PLATE_W = 1400;
const PLATE_H = 900;

export default function VhsSlot({ paperScale }: { paperScale: number }) {
  return (
    <div className="absolute left-0 top-0 [transform-style:preserve-3d]">
      {/* 종이판: 통로 안으로 들어간 테이프를 가립니다. 바탕과 같은 종이 텍스쳐를 무대 배율만큼 보정해 깝니다. */}
      <div
        className="absolute left-0 top-0"
        style={{
          width: PLATE_W,
          height: PLATE_H,
          transform: `translate3d(${-PLATE_W / 2}px, ${-PLATE_H / 2}px, 0px)`,
          backgroundColor: "var(--paper)",
          backgroundImage: "url(/textures/paper.jpg)",
          backgroundSize: `${350 / paperScale}px ${350 / paperScale}px`,
          maskImage: `linear-gradient(#000 0 0), radial-gradient(closest-side, #000 62%, transparent 100%)`,
          maskSize: `${SLOT_W}px ${SLOT_H}px, 100% 100%`,
          maskPosition: "center, center",
          maskRepeat: "no-repeat",
          maskComposite: "exclude",
        }}
      />
      {/* 통로 윗벽 · 아랫벽 */}
      {(["top", "bottom"] as const).map((side) => (
        <div
          key={side}
          className="absolute left-0 top-0"
          style={{
            width: SLOT_W,
            height: WELL_D,
            transform: `translate3d(${-SLOT_W / 2}px, ${(side === "top" ? top : bottom) - WELL_D / 2}px, ${-WELL_D / 2}px) rotateX(90deg)`,
            background:
              side === "top"
                ? "linear-gradient(0deg, #2b2c2f, #050505)"
                : "linear-gradient(180deg, #3a3b3e, #050505)",
          }}
        />
      ))}
      {/* 통로 양옆 벽 */}
      {([-1, 1] as const).map((side) => (
        <div
          key={side}
          className="absolute left-0 top-0 bg-[#141416]"
          style={{
            width: WELL_D,
            height: SLOT_H,
            transform: `translate3d(${side * (SLOT_W / 2) - WELL_D / 2}px, ${top}px, ${-WELL_D / 2}px) rotateY(90deg)`,
          }}
        />
      ))}
      {/* 통로 끝판: 이 너머로 들어간 테이프는 보이지 않습니다. */}
      <div
        className="absolute left-0 top-0 bg-[#050505]"
        style={{
          width: SLOT_W,
          height: SLOT_H,
          transform: `translate3d(${-SLOT_W / 2}px, ${top}px, ${-WELL_D}px)`,
        }}
      />

      {/* 덮개: 위쪽 경첩을 축으로, 테이프가 밀고 들어오면 안으로 젖혀집니다. */}
      <div
        data-flap
        className="absolute left-0 top-0 rounded-b-[4px]"
        style={{
          width: SLOT_W - 8,
          height: SLOT_H - 6,
          transformOrigin: "50% 0",
          transform: `translate3d(${-SLOT_W / 2 + 4}px, ${top + 2}px, -8px)`,
          background: "linear-gradient(180deg, #2e2f33, #1a1b1d)",
          boxShadow: "inset 0 -2px 0 #47484c",
        }}
      />

      {/* 종이를 파낸 듯한 입구 테두리 */}
      <div
        className="pointer-events-none absolute left-0 top-0 rounded-[6px] shadow-[inset_0_0_0_3px_#1b1b1d,inset_0_8px_12px_rgb(0_0_0/0.5),0_1px_0_1px_rgb(255_255_255/0.9),0_-2px_6px_rgb(0_0_0/0.18)]"
        style={{
          width: SLOT_W + 12,
          height: SLOT_H + 12,
          transform: `translate3d(${-SLOT_W / 2 - 6}px, ${top - 6}px, 0.5px)`,
        }}
      />
    </div>
  );
}
