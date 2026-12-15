"use client";

import { useMemo } from "react";

import { useTheme } from "@/components/layout/ThemeProvider";
import { ALGORITHM_COLORS } from "@/lib/constants/navigation";
import { getCostStats, getHeatmapBackground, posKey } from "@/lib/utils/grid";
import type { AlgorithmComparisonItem, CostMap, Grid, Position } from "@/types/api";

interface MiniPathPreviewProps {
  grid: Grid;
  start: Position;
  goal: Position;
  costMap: CostMap | null;
  selectedItem: AlgorithmComparisonItem | null;
}

export function MiniPathPreview({
  grid,
  start,
  goal,
  costMap,
  selectedItem,
}: MiniPathPreviewProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const pathSet = useMemo(() => {
    const set = new Set<string>();
    if (!selectedItem?.found) {
      return set;
    }
    for (const [r, c] of selectedItem.path) {
      set.add(posKey(r, c));
    }
    return set;
  }, [selectedItem]);

  const costStats = useMemo(() => getCostStats(grid, costMap), [grid, costMap]);
  const cols = grid[0]?.length ?? 1;
  const pathColor = selectedItem
    ? ALGORITHM_COLORS[selectedItem.algorithm]
    : "#10b981";

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-white/90 p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/80">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Path Visual Inspection
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {selectedItem
              ? `Showing ${selectedItem.name} — ${selectedItem.path_length} steps · Cost ${selectedItem.cost.toFixed(2)}`
              : "Run benchmark and click any row to inspect its route"}
          </p>
        </div>
        {selectedItem && (
          <span
            style={{ backgroundColor: `${pathColor}22`, color: pathColor }}
            className="rounded-lg px-2.5 py-1 font-mono text-xs font-bold uppercase"
          >
            {selectedItem.algorithm}
          </span>
        )}
      </div>

      <div
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(10px, 1fr))` }}
        className="mx-auto grid max-w-[460px] gap-1"
      >
        {grid.map((row, r) =>
          row.map((cell, c) => {
            const isObstacle = cell === 1;
            const isStart = start[0] === r && start[1] === c;
            const isGoal = goal[0] === r && goal[1] === c;
            const isPath = pathSet.has(posKey(r, c));
            const costVal = !isObstacle && costMap ? costMap[r]?.[c] ?? null : null;

            const bg = isObstacle
              ? undefined
              : isStart
                ? "#0284c7"
                : isGoal
                  ? "#10b981"
                  : isPath
                    ? pathColor
                    : costVal !== null
                      ? getHeatmapBackground(costVal, costStats.min, costStats.max, isDark)
                      : undefined;

            return (
              <div
                key={`${r}-${c}`}
                style={{ backgroundColor: bg }}
                className={`aspect-square rounded-xs ${
                  isObstacle
                    ? "bg-slate-800 dark:bg-slate-700"
                    : !bg
                      ? "bg-slate-100 dark:bg-slate-800/70"
                      : ""
                }`}
              />
            );
          }),
        )}
      </div>
    </div>
  );
}
