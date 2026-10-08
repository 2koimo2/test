/* eslint-disable @next/next/no-img-element -- 너비에 맞춰 늘어나는 0.5px 구분선 SVG */
import type { Work } from "@/lib/types";

// 연출 크레딧 이름 (없으면 첫 번째 크레딧), 최대 3명.
export function directorsOf(work: Work) {
  const directors = work.credits.filter((c) => c.role.includes("연출"));
  const list = directors.length > 0 ? directors : work.credits.slice(0, 1);
  return [...new Set(list.map((c) => c.name))].slice(0, 3);
}

// 메인 왼쪽 위 작품 정보 (Figma 10:62 ~ 10:77)
export default function WorkInfo({ work }: { work: Work | undefined }) {
  if (!work) {
    return (
      <p className="absolute left-6 top-[60px] font-display text-[19px] tracking-[-0.04em] lg:top-[10px]">
        아직 등록된 작품이 없어요.
      </p>
    );
  }

  const directors = directorsOf(work);

  return (
    <CornerInfo key={work.id} title={work.title}>
      <InfoRow label="project in">{work.exhibitionTitle ?? "—"}</InfoRow>
      <InfoRow label="year">{work.year}</InfoRow>
      <InfoRow label="directed by">
        {directors.length > 0
          ? directors.map((name) => (
              <span key={name} className="block">
                {name}
              </span>
            ))
          : "—"}
      </InfoRow>
    </CornerInfo>
  );
}

// 화면 왼쪽 위의 제목 + 정보 표 (메인 Figma 10:62, 전시 Figma 22:261).
// 바뀔 때마다 살짝 떠오르도록 부모에서 key를 바꿔 줍니다.
export function CornerInfo({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div
      aria-live="polite"
      className="absolute left-6 top-[60px] z-10 w-[min(396.7px,calc(100vw-48px))] animate-[rise_0.5s_ease-out] text-black motion-reduce:animate-none lg:top-[10.32px]"
    >
      <h1 className="truncate font-display text-[55px] leading-[67.7px] tracking-[-0.04em]">
        {title}
      </h1>
      <dl>{children}</dl>
    </div>
  );
}

// 구분선 + 라벨(왼쪽) + 값(오른쪽) 한 줄. 메인 · 작품 상세 · 전시에서 함께 씁니다.
export function InfoRow({
  label,
  children,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <img
        src="/home/divider.svg"
        alt=""
        width={396.7}
        height={0.5}
        className="block h-[0.5px] w-full"
      />
      <div className="flex items-start justify-between gap-6 pt-[5.5px]">
        <dt className="whitespace-nowrap pt-[1.5px] font-label text-[12px] leading-[normal] tracking-[-0.04em]">
          {label}
        </dt>
        <dd className="text-right font-display text-[19px] leading-[27px] tracking-[-0.04em]">
          {children}
        </dd>
      </div>
    </div>
  );
}
