"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Eye, Grid2X2, Layers } from "lucide-react";

import { useTheme } from "@/components/layout/ThemeProvider";
import { ALGORITHM_COLORS } from "@/lib/constants/navigation";
import { getCostStats, getHeatmapBackground, posKey } from "@/lib/utils/grid";
import type {
  AlgorithmComparisonItem,
  AlgorithmName,
  CostMap,
  Grid,
  Position,
} from "@/types/api";

interface MultiPathVisualizerProps {
  grid: Grid;
  start: Position;
  goal: Position;
  costMap: CostMap | null;
  results: AlgorithmComparisonItem[];
  selectedAlgo: AlgorithmName;
  onSelectAlgo: (algo: AlgorithmName) => void;
}

const OVERLAY_OFFSETS: Record<AlgorithmName, { dx: number; dy: number }> = {
  bfs: { dx: -0.14, dy: -0.14 },
  dfs: { dx: 0.14, dy: -0.14 },
  ucs: { dx: -0.14, dy: 0.14 },
  greedy: { dx: 0.14, dy: 0.14 },
  astar: { dx: 0, dy: 0 },
};

export function MultiPathVisualizer({
  grid,
  start,
  goal,
  costMap,
  results,
  selectedAlgo,
  onSelectAlgo,
}: MultiPathVisualizerProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [viewMode, setViewMode] = useState<"overlay" | "side-by-side">("overlay");
  const [visibleAlgos, setVisibleAlgos] = useState<Record<AlgorithmName, boolean>>({
    bfs: true,
    dfs: true,
    ucs: true,
    greedy: true,
    astar: true,
  });

  const costStats = useMemo(() => getCostStats(grid, costMap), [grid, costMap]);
  const rows = grid.length;
  const cols = grid[0]?.length ?? 1;

  const toggleAlgoVisibility = (id: AlgorithmName) => {
    setVisibleAlgos((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="flex h-full flex-col justify-between rounded-3xl border border-slate-200/90 bg-white/90 p-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900/80">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-slate-900 sm:text-base dark:text-white">
            Visual Route Comparison Studio
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Toggle algorithms to compare routes layered together or side-by-side.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-950/70">
          <button
            type="button"
            onClick={() => setViewMode("overlay")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
              viewMode === "overlay"
                ? "bg-gradient-to-r from-sky-600 to-emerald-600 text-white"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            All-5 Overlay
          </button>
          <button
            type="button"
            onClick={() => setViewMode("side-by-side")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
              viewMode === "side-by-side"
                ? "bg-gradient-to-r from-sky-600 to-emerald-600 text-white"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <Grid2X2 className="h-3.5 w-3.5" />
            5-Up Gallery
          </button>
        </div>
      </div>

      {viewMode === "overlay" ? (
        <div className="flex flex-1 flex-col justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {results.map((item) => {
              const enabled = visibleAlgos[item.algorithm];
              const color = ALGORITHM_COLORS[item.algorithm];
              return (
                <button
                  key={item.algorithm}
                  type="button"
                  onClick={() => {
                    toggleAlgoVisibility(item.algorithm);
                    onSelectAlgo(item.algorithm);
                  }}
                  style={{
                    borderColor: enabled ? color : undefined,
                    backgroundColor: enabled ? `${color}1f` : undefined,
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-[11px] font-bold transition-all ${
                    enabled
                      ? "text-slate-900 dark:text-white"
                      : "border-slate-200 bg-slate-50 text-slate-400 line-through dark:border-slate-800 dark:bg-slate-950/60"
                  }`}
                >
                  <span
                    style={{ backgroundColor: color }}
                    className="h-2 w-2 rounded-full"
                  />
                  <span className="font-mono uppercase">{item.algorithm}</span>
                  <span className="font-mono text-[10px] opacity-80">
                    ({item.cost.toFixed(1)})
                  </span>
                  <Eye className="h-3 w-3 opacity-60" />
                </button>
              );
            })}
          </div>

          <div className="relative mx-auto w-full max-w-[800px] overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-100/80 p-2 dark:border-slate-800 dark:bg-slate-950/80">
            <div className="relative aspect-[16/12] w-full" style={{ aspectRatio: `${cols} / ${rows}` }}>
              <div
                style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
                className="grid h-full w-full gap-[2px]"
              >
                {grid.map((rowArr, r) =>
                  rowArr.map((cell, c) => {
                    const isObstacle = cell === 1;
                    const isStart = start[0] === r && start[1] === c;
                    const isGoal = goal[0] === r && goal[1] === c;
                    const costVal = !isObstacle && costMap ? costMap[r]?.[c] ?? null : null;
                    const bg = isObstacle
                      ? undefined
                      : costVal !== null
                        ? getHeatmapBackground(costVal, costStats.min, costStats.max, isDark)
                        : undefined;

                    return (
                      <div
                        key={`${r}-${c}`}
                        style={{ backgroundColor: bg }}
                        className={`relative rounded-[3px] ${
                          isObstacle
                            ? "bg-slate-800 dark:bg-slate-700"
                            : !bg
                              ? "bg-white dark:bg-slate-900"
                              : ""
                        }`}
                      >
                        {isStart && (
                          <span className="absolute inset-0.5 rounded-xs border-2 border-blue-600 bg-blue-500/40" />
                        )}
                        {isGoal && (
                          <span className="absolute inset-0.5 rounded-xs border-2 border-emerald-500 bg-emerald-500/40" />
                        )}
                      </div>
                    );
                  }),
                )}
              </div>

              <svg
                viewBox={`0 0 ${cols} ${rows}`}
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                {results.map((item) => {
                  if (!item.found || !visibleAlgos[item.algorithm] || item.path.length < 2) {
                    return null;
                  }
                  const offset = OVERLAY_OFFSETS[item.algorithm];
                  const isFocused = selectedAlgo === item.algorithm;
                  const points = item.path
                    .map(([r, c]) => `${c + 0.5 + offset.dx},${r + 0.5 + offset.dy}`)
                    .join(" ");

                  return (
                    <polyline
                      key={item.algorithm}
                      points={points}
                      fill="none"
                      stroke={ALGORITHM_COLORS[item.algorithm]}
                      strokeWidth={isFocused ? 0.2 : 0.12}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeOpacity={isFocused ? 0.98 : 0.72}
                    />
                  );
                })}
              </svg>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((item, idx) => {
            const pathSet = new Set(item.path.map(([r, c]) => posKey(r, c)));
            const color = ALGORITHM_COLORS[item.algorithm];
            const isSelected = selectedAlgo === item.algorithm;

            return (
              <motion.button
                key={item.algorithm}
                type="button"
                onClick={() => onSelectAlgo(item.algorithm)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.04 }}
                className={`flex flex-col rounded-2xl border p-3 text-left transition-all ${
                  isSelected
                    ? "border-sky-500 bg-sky-500/5 ring-2 ring-sky-500/20"
                    : "border-slate-200 bg-slate-50/70 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/60"
                }`}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span
                    style={{ backgroundColor: `${color}22`, color }}
                    className="rounded-md px-2 py-0.5 font-mono text-[11px] font-extrabold uppercase"
                  >
                    {item.algorithm}
                  </span>
                  <span className="font-mono text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    {item.cost.toFixed(1)}
                  </span>
                </div>

                <div
                  style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
                  className="grid w-full gap-[1px] overflow-hidden rounded-lg bg-slate-200 p-[2px] dark:bg-slate-800"
                >
                  {grid.map((rowArr, r) =>
                    rowArr.map((cell, c) => {
                      const isObstacle = cell === 1;
                      const isStart = start[0] === r && start[1] === c;
                      const isGoal = goal[0] === r && goal[1] === c;
                      const isPath = pathSet.has(posKey(r, c));

                      const bg = isObstacle
                        ? undefined
                        : isStart
                          ? "#2563eb"
                          : isGoal
                            ? "#10b981"
                            : isPath
                              ? color
                              : undefined;

                      return (
                        <div
                          key={`${r}-${c}`}
                          style={{ backgroundColor: bg }}
                          className={`aspect-square ${
                            isObstacle
                              ? "bg-slate-800 dark:bg-slate-700"
                              : !bg
                                ? "bg-white dark:bg-slate-900"
                                : ""
                          }`}
                        />
                      );
                    }),
                  )}
                </div>

                <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-slate-500 dark:text-slate-400">
                  <span>{item.path_length} steps</span>
                  <span>{item.nodes_explored} nodes</span>
                </div>
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
}
