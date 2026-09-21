"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/works", label: "작품" },
  { href: "/members", label: "멤버" },
];

export default function NavLinks() {
  const pathname = usePathname();

  return (
    <nav aria-label="주요 메뉴" className="flex items-center gap-6 text-sm">
      {links.map(({ href, label }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`relative ${
              active
                ? "text-foreground"
                : "text-muted transition-colors hover:text-foreground"
            }`}
          >
            {label}
            {active ? (
              <span
                aria-hidden="true"
                className="absolute -bottom-2 left-1/2 size-1 -translate-x-1/2 rounded-full bg-accent"
              />
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
