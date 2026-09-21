import Link from "next/link";
import { getSiteSettings } from "@/lib/data";

export default async function SiteFooter() {
  const { nameKo, founded, email, instagram } = await getSiteSettings();

  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-6 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {founded}–{new Date().getFullYear()} {nameKo} 영상 동아리
        </p>
        <p className="flex flex-wrap gap-4">
          {email ? (
            <a
              href={`mailto:${email}`}
              className="transition-colors hover:text-foreground"
            >
              {email}
            </a>
          ) : null}
          {instagram ? <span>{instagram}</span> : null}
          <Link
            href="/admin"
            className="transition-colors hover:text-foreground"
          >
            관리자
          </Link>
        </p>
      </div>
    </footer>
  );
}
