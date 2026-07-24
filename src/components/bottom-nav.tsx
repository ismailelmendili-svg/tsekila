"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GitBranch, Map, List, Flag } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/journey", label: "Tree", icon: GitBranch },
  { href: "/journey/map", label: "Map", icon: Map },
  { href: "/journey/list", label: "List", icon: List },
  { href: "/journey/summary", label: "Summary", icon: Flag },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(14px,env(safe-area-inset-bottom))] pt-0">
      <div className="pointer-events-auto flex w-full max-w-sm items-center justify-between gap-1 rounded-2xl border border-border bg-card/85 p-1.5 shadow-[0_14px_34px_-18px_rgba(0,0,0,0.45)] backdrop-blur-md sm:max-w-md">
        {TABS.map((tab) => {
          const active = pathname === tab.href;
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "relative flex flex-1 flex-col items-center gap-1 rounded-xl py-2.5 text-[11px] font-semibold transition-colors",
                active ? "text-primary" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {active && (
                <span className="absolute inset-0 rounded-xl bg-primary/10" />
              )}
              <Icon size={18} className="relative" />
              <span className="relative">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
