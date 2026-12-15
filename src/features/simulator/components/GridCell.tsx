"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import { Bot, Flag, Play } from "lucide-react";

interface GridCellProps {
  row: number;
  col: number;
  isObstacle: boolean;
  isStart: boolean;
  isGoal: boolean;
  isRobot: boolean;
  isExplored: boolean;
  isPath: boolean;
  costValue: number | null;
  heatmapColor: string | null;
  showCostValue: boolean;
  isCompact: boolean;
  onPointerDown: (row: number, col: number) => void;
  onPointerEnter: (row: number, col: number) => void;
}

export const GridCell = memo(function GridCell({
  row,
  col,
  isObstacle,
  isStart,
  isGoal,
  isRobot,
  isExplored,
  isPath,
  costValue,
  heatmapColor,
  showCostValue,
  isCompact,
  onPointerDown,
  onPointerEnter,
}: GridCellProps) {
  const titleText = isObstacle
    ? `(${row}, ${col}) Obstacle`
    : costValue !== null
      ? `(${row}, ${col}) Cost: ${costValue.toFixed(2)}`
      : `(${row}, ${col}) Free`;

  return (
    <button
      type="button"
      title={titleText}
      onPointerDown={(event) => {
        event.preventDefault();
        onPointerDown(row, col);
      }}
      onPointerEnter={() => onPointerEnter(row, col)}
      style={{
        backgroundColor:
          !isObstacle && !isPath && heatmapColor ? heatmapColor : undefined,
      }}
      className={`relative flex aspect-square select-none items-center justify-center rounded-md border transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
        isObstacle
          ? "border-slate-900 bg-slate-800 shadow-inner dark:border-slate-600 dark:bg-slate-700"
          : isPath
            ? "border-emerald-500 bg-emerald-500/75 shadow-xs dark:border-emerald-300 dark:bg-emerald-500/70"
            : isExplored
              ? "border-cyan-500 bg-cyan-400/45 dark:border-cyan-400 dark:bg-cyan-500/40"
              : "border-slate-300 bg-white hover:border-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-sky-400"
      }`}
    >
      {!isObstacle && isExplored && !isPath && !isRobot && (
        <span className="pointer-events-none absolute inset-1 rounded-sm bg-sky-400/20 dark:bg-sky-400/20" />
      )}

      {!isObstacle && showCostValue && costValue !== null && !isRobot && !isStart && !isGoal && (
        <span
          className={`pointer-events-none z-10 font-mono font-semibold text-slate-800 dark:text-slate-100 ${
            isCompact ? "text-[8px]" : "text-[10px]"
          }`}
        >
          {costValue.toFixed(1)}
        </span>
      )}

      {isStart && !isRobot && (
        <span className="z-10 flex h-3/4 w-3/4 items-center justify-center rounded-md bg-sky-500/20 text-sky-600 dark:text-sky-300">
          <Play className={isCompact ? "h-2.5 w-2.5" : "h-3.5 w-3.5"} />
        </span>
      )}

      {isGoal && !isRobot && (
        <span className="z-10 flex h-3/4 w-3/4 items-center justify-center rounded-md bg-emerald-500/20 text-emerald-600 dark:text-emerald-300">
          <Flag className={isCompact ? "h-2.5 w-2.5" : "h-3.5 w-3.5"} />
        </span>
      )}

      {isRobot && (
        <motion.span
          layoutId="simulator-active-robot"
          transition={{ type: "spring", stiffness: 460, damping: 30 }}
          className="z-20 flex h-[82%] w-[82%] items-center justify-center rounded-md bg-gradient-to-br from-sky-500 to-emerald-500 text-white shadow-md shadow-sky-500/40"
        >
          <Bot className={isCompact ? "h-3 w-3" : "h-4 w-4"} />
        </motion.span>
      )}
    </button>
  );
});
