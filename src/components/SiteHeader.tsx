import Link from "next/link";
import { getSiteSettings, listWorks } from "@/lib/data";
import Logo from "./Logo";
import NavLinks from "./NavLinks";

// 화면 위 가운데에 떠 있는 알약 모양 내비게이션. Index를 열면 전체 작품 목록이 펼쳐집니다.
export default async function SiteHeader() {
  const [{ name }, works] = await Promise.all([getSiteSettings(), listWorks()]);
  const index = works.map(({ id, title, year }) => ({ id, title, year }));

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4">
      <NavLinks
        index={index}
        logo={
          <Link
            href="/"
            aria-label={`${name} 홈`}
            className="flex items-center px-2"
          >
            <Logo compact />
          </Link>
        }
      />
    </header>
  );
}
