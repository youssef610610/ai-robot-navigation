"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { BarChart3, Bot, Compass, Eye, Home } from "lucide-react";

import { BackendStatusBadge } from "@/components/layout/BackendStatusBadge";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/simulator", label: "Simulator", icon: Compass },
  { href: "/compare", label: "Compare", icon: BarChart3 },
  { href: "/vision", label: "Vision", icon: Eye },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-950/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex min-w-0 items-center gap-2 sm:gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-emerald-500 text-white shadow-md shadow-sky-500/20 transition-transform group-hover:scale-105 sm:h-9 sm:w-9">
            <Bot className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-xs font-bold tracking-tight text-slate-900 sm:text-sm dark:text-white">
              AutoNav AI
            </p>
            <p className="hidden text-[11px] text-slate-500 dark:text-slate-400 md:block">
              Autonomous Robot Navigation
            </p>
          </div>
        </Link>

        <nav className="flex shrink-0 items-center gap-0.5 rounded-2xl border border-slate-200/80 bg-slate-100/70 p-1 sm:gap-1 dark:border-slate-800 dark:bg-slate-900/70">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label={item.label}
                title={item.label}
                className={`relative flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors sm:px-3 sm:text-sm ${
                  isActive
                    ? "text-sky-700 dark:text-sky-300"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="active-nav-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-white shadow-xs ring-1 ring-slate-200/70 dark:bg-slate-800 dark:ring-slate-700"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4" />
                <span className="relative z-10 hidden sm:inline">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <BackendStatusBadge />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
