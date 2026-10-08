"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

// 사용자 화면의 상단 내비게이션(HomeNav)과 같은 모양: 로고 + Gill Sans 메뉴, 현재 메뉴는 굵게 + 점.
const links = [
  { href: "/admin/works", label: "project" },
  { href: "/admin/exhibitions", label: "exhibit" },
  { href: "/admin/members", label: "members" },
  { href: "/admin/settings", label: "settings" },
];

export default function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="관리자 메뉴" className="flex items-start gap-8">
      <Link href="/admin" aria-label="관리자 대시보드" className="shrink-0">
        <Image src="/home/logo.svg" alt="" width={43} height={25} priority />
      </Link>
      {links.map(({ href, label }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`relative flex flex-col items-center whitespace-nowrap font-gill text-[19px] leading-[22px] tracking-[-0.04em] text-black ${
              active
                ? "font-semibold"
                : "font-light transition-opacity hover:opacity-60"
            }`}
          >
            {label}
            {active ? (
              <Image
                src="/home/nav-dot.svg"
                alt=""
                width={4}
                height={4}
                className="mt-[3px] size-[5.375px]"
              />
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
