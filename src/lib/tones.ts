// 이미지가 없을 때 쓰는 모노톤 그라데이션 자리표시. id에 따라 고정된 색이 나옵니다.
const TONES = [
  ["#dcd6cc", "#9f9484"],
  ["#d8cfd0", "#a58c8a"],
  ["#d0d5d4", "#8a9895"],
  ["#d6d3c8", "#a09a82"],
  ["#d3d2dc", "#8f8ca8"],
  ["#cdd4d8", "#8798a2"],
  ["#d9d4cc", "#a89f92"],
  ["#d0d4dc", "#8f98ad"],
] as const;

export function tonesFor(seed: number) {
  return TONES[Math.abs(seed) % TONES.length];
}
