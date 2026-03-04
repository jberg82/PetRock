"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePlayerStore } from "@/store/playerStore";

const navItems = [
  { href: "/", label: "Home", icon: "🪨" },
  { href: "/closet", label: "Closet", icon: "👗" },
  { href: "/backgrounds", label: "BG", icon: "🖼️" },
  { href: "/shop", label: "Shop", icon: "🛒" },
  { href: "/quests", label: "Quests", icon: "📋" },
  { href: "/badges", label: "Badges", icon: "🏆" },
];

export default function Nav() {
  const pathname = usePathname();
  const coins = usePlayerStore((s) => s.coins);

  return (
    <>
      {/* Top bar */}
      <div className="fixed top-0 left-0 right-0 z-40 bg-stone-900/95 backdrop-blur border-b border-stone-700 px-4 py-2 flex items-center justify-between">
        <span className="font-bold text-amber-400 text-lg tracking-wide">Pet Rock</span>
        <span className="text-amber-300 font-semibold text-sm bg-stone-800 px-3 py-1 rounded-full border border-amber-700">
          🪙 {coins}
        </span>
      </div>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-stone-900/95 backdrop-blur border-t border-stone-700">
        <div className="flex justify-around items-center px-2 py-2 max-w-lg mx-auto">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg transition-colors ${
                  active
                    ? "text-amber-400 bg-stone-800"
                    : "text-stone-400 hover:text-stone-200"
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
