import Link from "next/link";
import AdminNav from "@/components/admin/AdminNav";
import Logo from "@/components/Logo";
import { requireAdmin } from "@/lib/auth";
import { logout } from "../login/actions";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex min-h-16 w-full max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-3">
          <Link href="/admin" className="flex items-center gap-3" aria-label="관리자 대시보드">
            <Logo />
            <span className="border border-line px-2 py-0.5 text-xs text-muted">관리자</span>
          </Link>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <AdminNav />
            <Link
              href="/"
              target="_blank"
              className="text-sm text-muted transition-colors hover:text-foreground"
            >
              사이트 보기 ↗
            </Link>
            <form action={logout}>
              <button
                type="submit"
                className="text-sm text-muted transition-colors hover:text-foreground"
              >
                로그아웃
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">{children}</main>
    </>
  );
}
