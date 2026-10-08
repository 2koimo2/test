import Link from "next/link";

// 관리자 화면도 사용자 화면과 같은 말투로: 종이 바탕, 0.5px 검은 선, 모두체 제목, KBIZ 라벨, Gill Sans 버튼.

export const inputClass =
  "w-full border-0 border-b-[0.5px] border-black bg-transparent px-0 py-2 font-body text-[16px] tracking-[-0.02em] outline-none transition-colors placeholder:text-black/30 focus:shadow-[0_1px_0_0_#000]";

export const textareaClass =
  "w-full rounded-[4px] border-[0.5px] border-black bg-transparent px-3 py-2 font-body text-[16px] leading-[1.6] tracking-[-0.02em] outline-none placeholder:text-black/30 focus:ring-1 focus:ring-black";

export const primaryButtonClass =
  "inline-flex items-center justify-center rounded-full bg-black px-6 py-2 font-gill text-[17px] tracking-[-0.03em] text-white transition-opacity hover:opacity-75 disabled:opacity-40";

export const secondaryButtonClass =
  "inline-flex items-center justify-center rounded-full border-[0.5px] border-black px-6 py-2 font-gill text-[17px] font-light tracking-[-0.03em] transition-colors hover:bg-black hover:text-white";

// 목록의 "수정 · 삭제" 같은 작은 텍스트 버튼
export const textButtonClass =
  "font-gill text-[15px] font-light tracking-[-0.03em] transition-opacity hover:opacity-50";

// 사용자 화면의 InfoRow와 같은 0.5px 구분선
export const dividerClass = "border-black border-t-[0.5px]";

export function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="block font-label text-[12px] tracking-[-0.04em]"
      >
        {label}
      </label>
      {hint ? (
        <p className="mt-1 font-body text-[12px] font-light leading-5 text-black/55">
          {hint}
        </p>
      ) : null}
      <div className="mt-2">{children}</div>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actionHref,
  actionLabel,
}: {
  title: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 pb-5">
      <div className="min-w-0">
        <h1 className="break-keep font-display text-[clamp(40px,4vw,55px)] leading-[1.2] tracking-[-0.04em]">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 font-body text-[15px] font-light tracking-[-0.02em] text-black/60">
            {description}
          </p>
        ) : null}
      </div>
      {actionHref && actionLabel ? (
        <Link href={actionHref} className={primaryButtonClass}>
          {actionLabel}
        </Link>
      ) : null}
    </header>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="rounded-[4px] border-[0.5px] border-accent-ink px-4 py-3 font-body text-sm text-accent-ink"
    >
      {message}
    </p>
  );
}

// 목록 한 줄: 왼쪽 썸네일, 가운데 제목과 정보, 오른쪽 수정 · 삭제
export function ListRow({
  href,
  title,
  meta,
  badge,
  thumb,
  actions,
}: {
  href: string;
  title: string;
  meta: React.ReactNode;
  badge?: React.ReactNode;
  thumb: React.ReactNode;
  actions: React.ReactNode;
}) {
  return (
    <li className={`flex items-center gap-5 py-4 ${dividerClass}`}>
      <Link
        href={href}
        className="shrink-0 transition-opacity hover:opacity-80"
        tabIndex={-1}
        aria-hidden
      >
        {thumb}
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <Link
            href={href}
            className="truncate font-display text-[24px] leading-[29px] tracking-[-0.04em] hover:opacity-60"
          >
            {title}
          </Link>
          {badge}
        </div>
        <p className="mt-1 font-label text-[12px] tracking-[-0.04em] text-black/60">
          {meta}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-4">{actions}</div>
    </li>
  );
}
