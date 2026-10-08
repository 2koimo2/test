import Link from "next/link";
import HomeNav from "@/components/home/HomeNav";
import { getSiteSettings } from "@/lib/data";

// 메인 페이지는 Figma 디자인(애드립 / Slide 16:9 - 1)대로 종이 바탕 위에 떠 있는 내비게이션만 둡니다.
export default async function HomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { name } = await getSiteSettings();
  return (
    <>
      <HomeNav name={name} />
      <main className="flex-1">{children}</main>
      {/* 관리자 로그인 입구: 화면을 방해하지 않도록 오른쪽 아래에 흐리게 둡니다. */}
      <Link
        href="/admin"
        className="fixed bottom-4 right-5 z-50 font-gill text-[13px] font-light tracking-[-0.02em] text-muted transition-colors hover:text-black"
      >
        admin
      </Link>
    </>
  );
}
