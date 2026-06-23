import Link from "next/link";

const NAV = [
  { href: "/correct", label: "작문 교정" },
  { href: "/coaching", label: "L1 코칭" },
  { href: "/culture", label: "문화맥락" },
  { href: "/teacher", label: "교원 대시보드" },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-40 backdrop-blur bg-white/85 border-b border-line">
      <div className="rule-gradient h-1" />
      <div className="max-w-6xl mx-auto px-5 h-14 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-baseline gap-2 shrink-0">
          <span className="text-xl font-extrabold text-hangeul-dk tracking-tight">한글로</span>
          <span className="text-[11px] font-bold text-gold-dk tracking-[0.2em] hidden sm:inline">HANGEULLO</span>
        </Link>
        <nav className="flex gap-0.5 text-sm overflow-x-auto">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="px-2.5 sm:px-3 py-1.5 rounded-lg text-sub hover:text-hangeul-dk hover:bg-hangeul-lt font-semibold whitespace-nowrap transition-colors"
            >
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
