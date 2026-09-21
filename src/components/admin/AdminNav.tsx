"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin/works", label: "작품" },
  { href: "/admin/exhibitions", label: "전시" },
  { href: "/admin/members", label: "멤버" },
  { href: "/admin/settings", label: "사이트 정보" },
];

export default function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="관리자 메뉴" className="flex items-center gap-5 text-sm">
      {links.map(({ href, label }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={
              active
                ? "border-b border-accent pb-0.5 text-foreground"
                : "pb-0.5 text-muted transition-colors hover:text-foreground"
            }
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
