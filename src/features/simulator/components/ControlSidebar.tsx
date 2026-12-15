"use client";

import Link from "next/link";
import {
  BarChart3,
  Brain,
  Eraser,
  FastForward,
  Flag,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  SkipForward,
  Square,
  Trash2,
  Zap,
} from "lucide-react";

import {
  type DrawTool,
  useNavigationStore,
} from "@/features/simulator/store/useNavigationStore";
import { DEFAULT_ALGORITHMS, GRID_PRESETS } from "@/lib/constants/navigation";

interface ControlSidebarProps {
  onRun: (instant?: boolean) => void;
  onTogglePlayPause: () => void;
  onStep: () => void;
  onPreviewCostMap: () => void;
}

const TOOLS: Array<{ id: DrawTool; label: string; icon: typeof Square }> = [
  { id: "obstacle", label: "Wall", icon: Square },
  { id: "erase", label: "Erase", icon: Eraser },
  { id: "start", label: "Start", icon: Play },
  { id: "goal", label: "Goal", icon: Flag },
];

export function ControlSidebar({
  onRun,
  onTogglePlayPause,
  onStep,
  onPreviewCostMap,
}: ControlSidebarProps) {
  const grid = useNavigationStore((state) => state.grid);
  const algorithm = useNavigationStore((state) => state.algorithm);
  const useMlCostMap = useNavigationStore((state) => state.useMlCostMap);
  const showHeatmap = useNavigationStore((state) => state.showHeatmap);
  const showCostValues = useNavigationStore((state) => state.showCostValues);
  const tool = useNavigationStore((state) => state.tool);
  const speedMs = useNavigationStore((state) => state.speedMs);
  const phase = useNavigationStore((state) => state.phase);
  const loading = useNavigationStore((state) => state.loading);
  const searchResult = useNavigationStore((state) => state.searchResult);
  const replanEvents = useNavigationStore((state) => state.replanEvents);

  const setAlgorithm = useNavigationStore((state) => state.setAlgorithm);
  const setUseMlCostMap = useNavigationStore((state) => state.setUseMlCostMap);
  const setShowHeatmap = useNavigationStore((state) => state.setShowHeatmap);
  const setShowCostValues = useNavigationStore((state) => state.setShowCostValues);
  const setTool = useNavigationStore((state) => state.setTool);
  const setSpeedMs = useNavigationStore((state) => state.setSpeedMs);
  const loadPreset = useNavigationStore((state) => state.loadPreset);
  const resizeMap = useNavigationStore((state) => state.resizeMap);
  const randomizeMap = useNavigationStore((state) => state.randomizeMap);
  const clearObstacles = useNavigationStore((state) => state.clearObstacles);
  const resetSimulation = useNavigationStore((state) => state.resetSimulation);

  const isRunning = phase === "exploring" || phase === "moving";
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;

  return (
    <aside className="flex flex-col gap-4 rounded-3xl border border-slate-200/90 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
      <div>
        <h2 className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
          Search Algorithm
        </h2>
        <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-2">
          {DEFAULT_ALGORITHMS.map((item) => {
            const active = algorithm === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setAlgorithm(item.id)}
                className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-all ${
                  active
                    ? "border-sky-500 bg-sky-500/10 text-sky-700 shadow-xs dark:border-sky-400 dark:text-sky-300"
                    : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-300"
                }`}
              >
                <div className="font-mono uppercase">{item.id}</div>
                <div className="mt-0.5 truncate text-[10px] font-normal opacity-80">
                  {item.weighted ? "Weighted" : "Unweighted"}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5 border-t border-slate-200/80 pt-3 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            <Brain className="h-3.5 w-3.5 text-amber-500" />
            ML Cost Map
          </span>
          <button
            type="button"
            onClick={onPreviewCostMap}
            disabled={loading}
            className="text-[11px] font-semibold text-sky-600 hover:text-sky-500 disabled:opacity-50 dark:text-sky-400"
          >
            Preview Heatmap
          </button>
        </div>

        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs font-medium dark:border-slate-800 dark:bg-slate-950/50">
          <span>Use Random Forest Costs</span>
          <input
            type="checkbox"
            checked={useMlCostMap}
            onChange={(event) => setUseMlCostMap(event.target.checked)}
            className="h-4 w-4 rounded"
          />
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-2.5 py-1.5 text-[11px] font-medium dark:border-slate-800 dark:bg-slate-950/50">
            <span>Heatmap</span>
            <input
              type="checkbox"
              checked={showHeatmap}
              onChange={(event) => setShowHeatmap(event.target.checked)}
              className="h-3.5 w-3.5"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-2.5 py-1.5 text-[11px] font-medium dark:border-slate-800 dark:bg-slate-950/50">
            <span>Numbers</span>
            <input
              type="checkbox"
              checked={showCostValues}
              onChange={(event) => setShowCostValues(event.target.checked)}
              className="h-3.5 w-3.5"
            />
          </label>
        </div>
      </div>

      <div className="space-y-2.5 border-t border-slate-200/80 pt-3 dark:border-slate-800">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
          <Layers className="h-3.5 w-3.5 text-sky-500" />
          Drawing Tool
        </span>
        <div className="grid grid-cols-4 gap-1.5">
          {TOOLS.map((item) => {
            const Icon = item.icon;
            const active = tool === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTool(item.id)}
                className={`flex flex-col items-center gap-1 rounded-xl border py-2 text-[11px] font-semibold transition-all ${
                  active
                    ? "border-sky-500 bg-sky-500/10 text-sky-700 dark:border-sky-400 dark:text-sky-300"
                    : "border-slate-200 bg-slate-50/70 text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5 border-t border-slate-200/80 pt-3 dark:border-slate-800">
        <span className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
          Map Presets & Size
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          {GRID_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => loadPreset(preset.id)}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-left text-[11px] font-semibold text-slate-700 transition-colors hover:border-sky-400 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-300"
            >
              {preset.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
            Rows: <span className="font-mono font-bold text-slate-900 dark:text-white">{rows}</span>
            <input
              type="range"
              min={5}
              max={25}
              value={rows}
              onChange={(event) => resizeMap(Number(event.target.value), cols)}
              className="mt-1 w-full"
            />
          </label>
          <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
            Cols: <span className="font-mono font-bold text-slate-900 dark:text-white">{cols}</span>
            <input
              type="range"
              min={5}
              max={25}
              value={cols}
              onChange={(event) => resizeMap(rows, Number(event.target.value))}
              className="mt-1 w-full"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => randomizeMap(0.24)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-sky-400 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Random
          </button>
          <button
            type="button"
            onClick={clearObstacles}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-rose-400 hover:text-rose-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Walls
          </button>
        </div>
      </div>

      <div className="space-y-2.5 border-t border-slate-200/80 pt-3 dark:border-slate-800">
        <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
          Animation Delay:{" "}
          <span className="font-mono font-bold text-slate-900 dark:text-white">
            {speedMs} ms
          </span>
          <input
            type="range"
            min={15}
            max={200}
            step={5}
            value={speedMs}
            onChange={(event) => setSpeedMs(Number(event.target.value))}
            className="mt-1 w-full"
          />
        </label>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onRun(false)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-600 to-emerald-600 px-3 py-2.5 text-xs font-bold text-white shadow-md shadow-sky-500/20 transition-transform hover:scale-[1.01] disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" />
            {loading ? "Running..." : "Run Search"}
          </button>
          <button
            type="button"
            onClick={() => onRun(true)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-sky-300 bg-sky-50 px-3 py-2.5 text-xs font-bold text-sky-700 hover:bg-sky-100 disabled:opacity-50 dark:border-sky-500/40 dark:bg-sky-500/10 dark:text-sky-300"
          >
            <Zap className="h-3.5 w-3.5" />
            Instant
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={onTogglePlayPause}
            disabled={!searchResult}
            className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 py-1.5 text-[11px] font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300"
          >
            {isRunning ? <Pause className="h-3.5 w-3.5" /> : <FastForward className="h-3.5 w-3.5" />}
            {isRunning ? "Pause" : "Resume"}
          </button>
          <button
            type="button"
            onClick={onStep}
            disabled={!searchResult}
            className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 py-1.5 text-[11px] font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300"
          >
            <SkipForward className="h-3.5 w-3.5" />
            Step
          </button>
          <button
            type="button"
            onClick={resetSimulation}
            className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-amber-400 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        <Link
          href="/compare"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50/80 py-2 text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-300"
        >
          <BarChart3 className="h-3.5 w-3.5" />
          Compare All 5 on This Map
        </Link>
      </div>

      {replanEvents.length > 0 && (
        <div className="space-y-1.5 border-t border-slate-200/80 pt-3 dark:border-slate-800">
          <span className="text-[11px] font-bold tracking-wider text-amber-600 uppercase dark:text-amber-400">
            Live Replan Log
          </span>
          <div className="space-y-1">
            {replanEvents.map((ev) => (
              <div
                key={ev.id}
                className="rounded-lg bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-800 dark:text-amber-200"
              >
                <span className="font-mono font-bold">#{ev.id}</span> Obstacle at (
                {ev.obstacle[0]},{ev.obstacle[1]}) —{" "}
                {ev.foundNewPath ? `Rerouted (cost ${ev.newCost.toFixed(2)})` : "Blocked"}
              </div>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
