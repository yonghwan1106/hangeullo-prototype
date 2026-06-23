"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/correct", label: "작문 교정" },
  { href: "/coaching", label: "L1 코칭" },
  { href: "/culture", label: "문화맥락" },
  { href: "/teacher", label: "교원 대시보드" },
];

export default function Header() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 glass border-b border-line">
      <div className="rule-gradient h-1" />
      <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-baseline gap-2 shrink-0 group">
          <span className="text-[22px] font-extrabold text-hangeul-dk tracking-tight group-hover:text-hangeul transition-colors">
            한글로
          </span>
          <span className="text-[10px] font-bold text-gold-dk tracking-[0.22em] hidden sm:inline">HANGEULLO</span>
        </Link>
        <nav className="flex gap-0.5 text-sm overflow-x-auto">
          {NAV.map((n) => {
            const active = pathname === n.href;
            return (
              <Link
                key={n.href}
                href={n.href}
                className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-colors ${
                  active ? "bg-hangeul text-white" : "text-sub hover:text-hangeul-dk hover:bg-hangeul-lt"
                }`}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
