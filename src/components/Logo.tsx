import { getSiteSettings } from "@/lib/data";

// 뷰파인더 모서리 + 녹화 중 표시(오렌지 점)를 모티브로 한 임시 로고.
export default async function Logo({ compact = false }: { compact?: boolean }) {
  const { name } = await getSiteSettings();
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6">
        <path
          d="M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="square"
        />
        <circle cx="12" cy="12" r="3.5" className="fill-accent" />
      </svg>
      <span
        className={`font-mono text-sm font-medium tracking-[0.2em] ${compact ? "hidden sm:inline" : ""}`}
      >
        {name}
      </span>
    </span>
  );
}
