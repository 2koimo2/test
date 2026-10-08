import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      {/* 떠 있는 내비게이션에 가리지 않도록 위쪽 여백을 둡니다. */}
      <main className="flex-1 pt-16">{children}</main>
      <SiteFooter />
    </>
  );
}
