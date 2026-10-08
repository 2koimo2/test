import type { Exhibition } from "./types";

const dot = (date: string) => date.replaceAll("-", ".");

// 전시 기간을 2026.11.09 – 11.15 처럼 보여줍니다.
// 해가 바뀌면 2026.12.28 – 2027.01.03, 하루짜리거나 시작일만 있으면 그 날짜, 둘 다 없으면 연도.
export function formatPeriod(
  exhibition: Pick<Exhibition, "startsOn" | "endsOn" | "year">,
) {
  const { startsOn, endsOn, year } = exhibition;
  if (!startsOn) return String(year);
  if (!endsOn || endsOn === startsOn) return dot(startsOn);
  const sameYear = startsOn.slice(0, 4) === endsOn.slice(0, 4);
  return `${dot(startsOn)} – ${dot(sameYear ? endsOn.slice(5) : endsOn)}`;
}
