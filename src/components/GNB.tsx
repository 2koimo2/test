'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { theme } from '@/lib/theme';

export default function GNB() {
  const { state, dispatch } = useApp();
  const pathname = usePathname();
  const t = theme[state.mode];

  const navLinks = [
    { href: '/', label: '홈' },
    { href: '/projects', label: '프로젝트' },
    { href: '/report', label: '리포트' },
    { href: '/archive', label: '보관함' },
  ];

  return (
    <header className={`sticky top-0 z-50 border-b transition-colors duration-300 ${t.gnb}`}>
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center gap-4">
        <Link href="/" className={`font-bold text-base tracking-tight shrink-0 ${t.gnbText}`}>
          Planner
        </Link>

        <nav className="flex gap-0.5 flex-1">
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                pathname === href ? t.gnbNavActive : t.gnbNav
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        <Link
          href="/report"
          className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium transition-colors ${t.gnbToken}`}
        >
          🪙 <span className="tabular-nums">{state.tokens}</span>
        </Link>

        <button
          onClick={() => dispatch({ type: 'SET_MODE', mode: state.mode === 'WORK' ? 'LIFE' : 'WORK' })}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold border transition-all duration-200 ${t.toggle}`}
        >
          {t.toggleText}
        </button>
      </div>
    </header>
  );
}
