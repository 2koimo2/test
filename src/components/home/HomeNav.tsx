"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "project" },
  { href: "/members", label: "members" },
  { href: "/exhibit", label: "exhibit" },
];

// 메인 페이지 상단 가운데 내비게이션 (Figma 8:52)
export default function HomeNav({ name }: { name: string }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="주요 메뉴"
      className="fixed left-1/2 top-[12.5px] z-50 flex -translate-x-1/2 items-start gap-8"
    >
      <Link href="/" aria-label={`${name} 홈`} className="shrink-0">
        <Image src="/home/logo.svg" alt="" width={43} height={25} priority />
      </Link>
      {links.map(({ href, label }) => {
        // 작품 상세(/works/123)는 project, 전시 목록·상세(/exhibit…)는 exhibit으로 봅니다.
        const active =
          href === "/"
            ? pathname === "/" || pathname.startsWith("/works/")
            : pathname === href || pathname.startsWith(`${href}/`);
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
