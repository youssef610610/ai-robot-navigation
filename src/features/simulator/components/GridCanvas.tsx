"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { AlertTriangle, Sparkles } from "lucide-react";

import { useTheme } from "@/components/layout/ThemeProvider";
import { GridCell } from "@/features/simulator/components/GridCell";
import { useNavigationStore } from "@/features/simulator/store/useNavigationStore";
import { getCostStats, getHeatmapBackground, posKey } from "@/lib/utils/grid";

interface GridCanvasProps {
  onDynamicObstacle: (row: number, col: number) => void;
}

export function GridCanvas({ onDynamicObstacle }: GridCanvasProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const grid = useNavigationStore((state) => state.grid);
  const start = useNavigationStore((state) => state.start);
  const goal = useNavigationStore((state) => state.goal);
  const robotPosition = useNavigationStore((state) => state.robotPosition);
  const costMap = useNavigationStore((state) => state.costMap);
  const showHeatmap = useNavigationStore((state) => state.showHeatmap);
  const showCostValues = useNavigationStore((state) => state.showCostValues);
  const searchResult = useNavigationStore((state) => state.searchResult);
  const phase = useNavigationStore((state) => state.phase);
  const exploredStep = useNavigationStore((state) => state.exploredStep);
  const applyCellEdit = useNavigationStore((state) => state.applyCellEdit);

  const isDraggingRef = useRef(false);

  useEffect(() => {
    const stopDrag = () => {
      isDraggingRef.current = false;
    };
    window.addEventListener("pointerup", stopDrag);
    return () => window.removeEventListener("pointerup", stopDrag);
  }, []);

  const isLiveReplanMode = phase === "moving" || (phase === "paused" && Boolean(searchResult?.found));

  const handleCellPointerDown = useCallback(
    (row: number, col: number) => {
      if (isLiveReplanMode) {
        onDynamicObstacle(row, col);
        return;
      }
      isDraggingRef.current = true;
      applyCellEdit(row, col);
    },
    [applyCellEdit, isLiveReplanMode, onDynamicObstacle],
  );

  const handleCellPointerEnter = useCallback(
    (row: number, col: number) => {
      if (!isDraggingRef.current || isLiveReplanMode) {
        return;
      }
      applyCellEdit(row, col);
    },
    [applyCellEdit, isLiveReplanMode],
  );

  const exploredSet = useMemo(() => {
    const set = new Set<string>();
    if (!searchResult) {
      return set;
    }
    const limit = Math.min(exploredStep, searchResult.explored.length);
    for (let i = 0; i < limit; i += 1) {
      const [r, c] = searchResult.explored[i];
      set.add(posKey(r, c));
    }
    return set;
  }, [searchResult, exploredStep]);

  const pathSet = useMemo(() => {
    const set = new Set<string>();
    if (!searchResult || !searchResult.found) {
      return set;
    }
    if (phase === "exploring" && exploredStep < searchResult.explored.length) {
      return set;
    }
    for (const [r, c] of searchResult.path) {
      set.add(posKey(r, c));
    }
    return set;
  }, [searchResult, phase, exploredStep]);

  const costStats = useMemo(() => getCostStats(grid, costMap), [grid, costMap]);

  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const isCompact = cols >= 18 || rows >= 18;

  return (
    <div className="flex flex-col gap-3 rounded-3xl border border-slate-200/90 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono dark:bg-slate-800">
            {rows} × {cols} Grid
          </span>
          {isLiveReplanMode ? (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/15 px-2.5 py-1 text-amber-700 dark:text-amber-300">
              <AlertTriangle className="h-3.5 w-3.5" />
              Live Replan Active — Click any open cell to drop a dynamic obstacle
            </span>
          ) : (
            <span className="hidden items-center gap-1.5 text-slate-500 sm:inline-flex dark:text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-sky-500" />
              Click & drag to paint cells
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs bg-sky-500" />
            Robot / Start
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs bg-emerald-500" />
            Path / Goal
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs bg-sky-400/40 ring-1 ring-sky-400" />
            Explored
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs bg-slate-800" />
            Obstacle
          </span>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(${isCompact ? "18px" : "22px"}, 1fr))`,
          }}
          className="mx-auto grid w-full max-w-[780px] gap-1 touch-none"
        >
          {grid.map((rowArr, r) =>
            rowArr.map((cell, c) => {
              const key = posKey(r, c);
              const isObstacle = cell === 1;
              const costVal = !isObstacle && costMap ? costMap[r]?.[c] ?? null : null;
              const heatColor =
                showHeatmap && costVal !== null
                  ? getHeatmapBackground(costVal, costStats.min, costStats.max, isDark)
                  : null;

              return (
                <GridCell
                  key={key}
                  row={r}
                  col={c}
                  isObstacle={isObstacle}
                  isStart={start[0] === r && start[1] === c}
                  isGoal={goal[0] === r && goal[1] === c}
                  isRobot={robotPosition[0] === r && robotPosition[1] === c}
                  isExplored={exploredSet.has(key)}
                  isPath={pathSet.has(key)}
                  costValue={costVal}
                  heatmapColor={heatColor}
                  showCostValue={showCostValues}
                  isCompact={isCompact}
                  onPointerDown={handleCellPointerDown}
                  onPointerEnter={handleCellPointerEnter}
                />
              );
            }),
          )}
        </div>
      </div>

      {showHeatmap && costMap && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2 text-xs dark:border-slate-800 dark:bg-slate-950/60">
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            ML Traversal Risk Heatmap
          </span>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
              Safe ({costStats.min.toFixed(2)})
            </span>
            <div className="h-2.5 w-32 rounded-full bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-500" />
            <span className="font-mono text-[11px] text-rose-600 dark:text-rose-400">
              High Risk ({costStats.max.toFixed(2)})
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
