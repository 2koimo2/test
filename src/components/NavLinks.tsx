"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const links = [
  { href: "/works", label: "작품" },
  { href: "/members", label: "멤버" },
];

type IndexItem = { id: number; title: string; year: number };

export default function NavLinks({
  logo,
  index,
}: {
  logo: React.ReactNode;
  index: IndexItem[];
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [prevPath, setPrevPath] = useState(pathname);
  const rootRef = useRef<HTMLDivElement>(null);

  // 페이지가 바뀌면 목록을 닫습니다.
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className="pointer-events-auto w-full max-w-md overflow-hidden rounded-md bg-white text-[#111] shadow-[0_8px_30px_rgb(0_0_0/0.12)]"
    >
      <nav
        aria-label="주요 메뉴"
        className="flex items-center justify-between gap-2 p-1.5 text-sm"
      >
        {logo}
        <ul className="flex items-center gap-0.5">
          {links.map(({ href, label }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`block rounded px-3 py-1.5 transition-colors ${
                    active ? "bg-black/[0.06]" : "hover:bg-black/[0.06]"
                  }`}
                >
                  {label}
                </Link>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              aria-expanded={open}
              aria-controls="nav-index"
              onClick={() => setOpen((v) => !v)}
              className={`flex items-center gap-1.5 rounded px-3 py-1.5 transition-colors ${
                open ? "bg-black/[0.06]" : "hover:bg-black/[0.06]"
              }`}
            >
              Index
              <svg
                viewBox="0 0 12 12"
                aria-hidden="true"
                className={`size-2.5 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
              >
                <path
                  d="M2 4l4 4 4-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
            </button>
          </li>
        </ul>
      </nav>

      <div
        id="nav-index"
        inert={!open}
        className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          {index.length === 0 ? (
            <p className="border-t border-black/10 px-4 py-3 text-sm text-black/50">
              아직 등록된 작품이 없어요.
            </p>
          ) : (
            <ul className="max-h-[60svh] overflow-y-auto overscroll-contain border-t border-black/10 p-1.5">
              {index.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/works/${item.id}`}
                    className="flex items-baseline justify-between gap-4 rounded px-3 py-2 transition-colors hover:bg-black/[0.06]"
                  >
                    <span className="font-medium">{item.title}</span>
                    <span className="font-mono text-xs text-black/50">
                      {item.year}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
