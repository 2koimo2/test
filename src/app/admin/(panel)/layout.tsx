import Link from "next/link";
import AdminNav from "@/components/admin/AdminNav";
import { textButtonClass } from "@/components/admin/fields";
import { requireAdmin } from "@/lib/auth";
import { logout } from "../login/actions";

export default async function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();

  return (
    <>
      {/* 사용자 화면처럼 위 가운데에 메뉴, 오른쪽 위에 사이트 보기 · 로그아웃 */}
      <header className="relative flex flex-col items-center gap-4 px-6 pt-[12.5px] lg:block">
        <p className="font-label text-[12px] tracking-[-0.04em] text-black/60 lg:absolute lg:left-6 lg:top-[16px]">
          admin
        </p>
        <div className="flex justify-center overflow-x-auto">
          <AdminNav />
        </div>
        <div className="flex items-center gap-5 lg:absolute lg:right-6 lg:top-[12.5px]">
          <Link href="/" target="_blank" className={textButtonClass}>
            site ↗
          </Link>
          <form action={logout}>
            <button type="submit" className={textButtonClass}>
              logout
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1000px] flex-1 px-6 pb-[120px] pt-[72px] font-body">
        {children}
      </main>
    </>
  );
}
