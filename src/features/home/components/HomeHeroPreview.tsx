"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Bot, Flag, Sparkles } from "lucide-react";

const DEMO_GRID = [
  [0, 0, 0, 1, 0, 0, 0],
  [0, 1, 0, 1, 0, 1, 0],
  [0, 1, 0, 0, 0, 1, 0],
  [0, 0, 0, 1, 0, 0, 0],
  [1, 1, 0, 1, 1, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
];

const DEMO_PATH: Array<[number, number]> = [
  [0, 0],
  [0, 1],
  [0, 2],
  [1, 2],
  [2, 2],
  [2, 3],
  [2, 4],
  [3, 4],
  [3, 5],
  [4, 5],
  [5, 5],
  [5, 6],
];

const DEMO_COSTS = [
  [2.1, 3.8, 4.9, 0.0, 5.2, 3.1, 2.0],
  [3.9, 0.0, 6.4, 0.0, 6.2, 0.0, 3.5],
  [4.0, 0.0, 5.1, 4.4, 4.7, 0.0, 3.6],
  [3.4, 4.2, 4.6, 0.0, 4.9, 3.2, 2.4],
  [0.0, 0.0, 5.7, 0.0, 0.0, 4.1, 2.6],
  [4.1, 3.9, 3.5, 3.4, 3.1, 2.5, 1.9],
];

export function HomeHeroPreview() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStep((prev) => (prev + 1) % DEMO_PATH.length);
    }, 520);
    return () => window.clearInterval(timer);
  }, []);

  const robotPos = DEMO_PATH[step];
  const visitedSet = new Set(
    DEMO_PATH.slice(0, step + 1).map(([r, c]) => `${r},${c}`),
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.55, delay: 0.15 }}
      className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white/90 p-3.5 shadow-2xl shadow-sky-500/10 backdrop-blur-md sm:p-5 dark:border-slate-800 dark:bg-slate-900/90"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 sm:mb-4">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
          <span className="text-xs font-semibold tracking-wide text-slate-600 uppercase dark:text-slate-300">
            Live A* + ML Cost Map Preview
          </span>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/10 px-2.5 py-1 text-[11px] font-semibold text-sky-700 dark:text-sky-300">
          <Sparkles className="h-3 w-3" />
          Step {step + 1}/{DEMO_PATH.length}
        </span>
      </div>

      <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
        {DEMO_GRID.map((row, r) =>
          row.map((cell, c) => {
            const isObstacle = cell === 1;
            const isRobot = robotPos[0] === r && robotPos[1] === c;
            const isGoal = r === 5 && c === 6;
            const isVisited = visitedSet.has(`${r},${c}`);
            const cost = DEMO_COSTS[r][c];
            const ratio = Math.min(1, Math.max(0, (cost - 1.9) / 4.5));
            const heatBg = isObstacle
              ? undefined
              : `hsla(${Math.round(145 - ratio * 135)}, 75%, 50%, 0.18)`;

            return (
              <div
                key={`${r}-${c}`}
                style={{ backgroundColor: isObstacle ? undefined : heatBg }}
                className={`relative flex aspect-square items-center justify-center rounded-lg border font-mono text-[9px] transition-colors sm:rounded-xl sm:text-[10px] ${
                  isObstacle
                    ? "border-slate-700 bg-slate-800 dark:border-slate-700 dark:bg-slate-800"
                    : isVisited
                      ? "border-sky-400/70 ring-1 ring-sky-400/40 dark:border-sky-500/60"
                      : "border-slate-200/70 dark:border-slate-800"
                }`}
              >
                {!isObstacle && !isRobot && !isGoal && (
                  <span className="text-[9px] text-slate-500 sm:text-[10px] dark:text-slate-400">
                    {cost.toFixed(1)}
                  </span>
                )}
                {isGoal && !isRobot && (
                  <Flag className="h-3.5 w-3.5 text-emerald-500 sm:h-4 sm:w-4" />
                )}
                {isRobot && (
                  <motion.div
                    layoutId="hero-preview-robot"
                    transition={{ type: "spring", stiffness: 420, damping: 28 }}
                    className="flex h-5 w-5 items-center justify-center rounded-md bg-gradient-to-br from-sky-500 to-emerald-500 text-white shadow-md shadow-sky-500/40 sm:h-7 sm:w-7 sm:rounded-lg"
                  >
                    <Bot className="h-3 w-3 sm:h-4 sm:w-4" />
                  </motion.div>
                )}
              </div>
            );
          }),
        )}
      </div>

      <div className="mt-3.5 grid grid-cols-3 gap-1.5 text-center sm:mt-4 sm:gap-2">
        <div className="rounded-xl bg-slate-100/80 px-2 py-2 sm:px-3 dark:bg-slate-800/70">
          <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
            Algorithm
          </p>
          <p className="text-xs font-bold text-slate-900 dark:text-white">A* Optimal</p>
        </div>
        <div className="rounded-xl bg-slate-100/80 px-3 py-2 dark:bg-slate-800/70">
          <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
            ML Model
          </p>
          <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
            Random Forest
          </p>
        </div>
        <div className="rounded-xl bg-slate-100/80 px-3 py-2 dark:bg-slate-800/70">
          <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
            Vision
          </p>
          <p className="text-xs font-bold text-sky-600 dark:text-sky-400">YOLO11 Ready</p>
        </div>
      </div>
    </motion.div>
  );
}
