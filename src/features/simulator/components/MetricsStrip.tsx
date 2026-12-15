"use client";

import { motion } from "framer-motion";
import {
  CheckCircle2,
  Clock,
  Footprints,
  GitBranch,
  RefreshCcw,
  Route,
  XCircle,
} from "lucide-react";

import { useNavigationStore } from "@/features/simulator/store/useNavigationStore";
import { formatNumber } from "@/lib/utils/grid";

export function MetricsStrip() {
  const searchResult = useNavigationStore((state) => state.searchResult);
  const replanCount = useNavigationStore((state) => state.replanCount);
  const phase = useNavigationStore((state) => state.phase);

  const cards = [
    {
      label: "Status",
      value: !searchResult
        ? "Ready"
        : searchResult.found
          ? phase === "completed"
            ? "Reached Goal"
            : "Path Found"
          : "No Path",
      icon: !searchResult || searchResult.found ? CheckCircle2 : XCircle,
      tone: !searchResult
        ? "text-slate-600 dark:text-slate-300"
        : searchResult.found
          ? "text-emerald-600 dark:text-emerald-400"
          : "text-rose-600 dark:text-rose-400",
    },
    {
      label: "Path Length",
      value: searchResult ? `${searchResult.path_length} steps` : "—",
      icon: Footprints,
      tone: "text-sky-600 dark:text-sky-400",
    },
    {
      label: "Total Cost",
      value: searchResult ? formatNumber(searchResult.cost, 2) : "—",
      icon: Route,
      tone: "text-amber-600 dark:text-amber-400",
    },
    {
      label: "Nodes Explored",
      value: searchResult ? String(searchResult.nodes_explored) : "—",
      icon: GitBranch,
      tone: "text-violet-600 dark:text-violet-400",
    },
    {
      label: "Execution Time",
      value: searchResult ? `${formatNumber(searchResult.time_ms, 3)} ms` : "—",
      icon: Clock,
      tone: "text-cyan-600 dark:text-cyan-400",
    },
    {
      label: "Live Replans",
      value: String(replanCount),
      icon: RefreshCcw,
      tone: "text-emerald-600 dark:text-emerald-400",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: index * 0.04 }}
            className="rounded-2xl border border-slate-200/90 bg-white/90 px-3.5 py-3 shadow-xs dark:border-slate-800 dark:bg-slate-900/80"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {card.label}
              </span>
              <Icon className={`h-4 w-4 ${card.tone}`} />
            </div>
            <p className={`mt-1.5 text-base font-bold tracking-tight ${card.tone}`}>
              {card.value}
            </p>
          </motion.div>
        );
      })}
    </div>
  );
}
