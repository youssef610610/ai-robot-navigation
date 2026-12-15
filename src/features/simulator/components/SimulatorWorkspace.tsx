"use client";

import { useState } from "react";
import { AlertCircle, Box, Grid2X2 } from "lucide-react";

import { ControlSidebar } from "@/features/simulator/components/ControlSidebar";
import { GridCanvas } from "@/features/simulator/components/GridCanvas";
import { Maze3DCanvas } from "@/features/simulator/components/Maze3DCanvas";
import { MetricsStrip } from "@/features/simulator/components/MetricsStrip";
import { usePlaybackEngine } from "@/features/simulator/hooks/usePlaybackEngine";
import { useNavigationStore } from "@/features/simulator/store/useNavigationStore";

export function SimulatorWorkspace() {
  const [viewMode, setViewMode] = useState<"3d" | "2d">("3d");
  const error = useNavigationStore((state) => state.error);
  const {
    runSearch,
    previewCostMap,
    handleDynamicObstacle,
    togglePlayPause,
    stepForward,
  } = usePlaybackEngine();

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Interactive 3D Maze Navigation Simulator
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Explore a realistic 3D stone maze, visualize ML traversal risk heatmaps,
            follow the autonomous rover, and drop dynamic walls mid-run.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 self-start rounded-2xl border border-slate-200 bg-white p-1 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setViewMode("3d")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
              viewMode === "3d"
                ? "bg-gradient-to-r from-sky-600 to-emerald-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <Box className="h-3.5 w-3.5" />
            3D Maze
          </button>
          <button
            type="button"
            onClick={() => setViewMode("2d")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
              viewMode === "2d"
                ? "bg-gradient-to-r from-sky-600 to-emerald-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <Grid2X2 className="h-3.5 w-3.5" />
            2D Grid
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      <MetricsStrip />

      <div className="grid items-start gap-5 lg:grid-cols-12">
        <div className="order-2 min-w-0 lg:order-1 lg:col-span-4 xl:col-span-3">
          <ControlSidebar
            onRun={runSearch}
            onTogglePlayPause={togglePlayPause}
            onStep={stepForward}
            onPreviewCostMap={previewCostMap}
          />
        </div>
        <div className="order-1 min-w-0 lg:order-2 lg:col-span-8 xl:col-span-9">
          {viewMode === "3d" ? (
            <Maze3DCanvas
              onDynamicObstacle={handleDynamicObstacle}
              onRun={() => void runSearch()}
              onTogglePlayPause={togglePlayPause}
              onStep={stepForward}
            />
          ) : (
            <GridCanvas onDynamicObstacle={handleDynamicObstacle} />
          )}
        </div>
      </div>
    </div>
  );
}
