"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Brain,
  Gauge,
  Ruler,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

const MINI_GRID = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 1, 1, 1, 1, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 1, 1, 1, 1, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0],
];

const UNIFORM_PATH = new Set([
  "2,0",
  "2,1",
  "2,2",
  "2,3",
  "2,4",
  "2,5",
  "2,6",
  "2,7",
]);

const ML_SAFE_PATH = new Set([
  "2,0",
  "1,0",
  "0,0",
  "0,1",
  "0,2",
  "0,3",
  "0,4",
  "0,5",
  "0,6",
  "0,7",
  "1,7",
  "2,7",
]);

const CELL_RISK = [
  [2.1, 2.4, 3.2, 3.1, 3.0, 3.3, 2.5, 2.2],
  [2.5, 4.1, 0.0, 0.0, 0.0, 0.0, 4.0, 2.4],
  [3.4, 5.2, 8.9, 9.2, 9.1, 8.8, 5.1, 3.3],
  [2.6, 4.2, 0.0, 0.0, 0.0, 0.0, 4.1, 2.5],
  [2.2, 2.6, 3.4, 3.3, 3.4, 3.2, 2.7, 2.3],
];

const ML_FEATURES = [
  {
    name: "Distance to Nearest Obstacle",
    key: "distance_to_obstacle",
    weight: "5 / d",
    description:
      "Manhattan distance to the closest wall (capped at 10). Tight walls sharply elevate traversal cost.",
    icon: Ruler,
    accent: "text-sky-600 dark:text-sky-400",
  },
  {
    name: "Local Obstacle Density",
    key: "obstacle_density",
    weight: "+ 2 × density",
    description:
      "Fraction of blocked 4-directional neighbors. Penalizes narrow choke points and dead-end corners.",
    icon: Gauge,
    accent: "text-amber-600 dark:text-amber-400",
  },
  {
    name: "Congestion Factor",
    key: "congestion_level",
    weight: "+ 3 × congestion",
    description:
      "Dynamic environmental traffic risk learned across 1,000 synthetic scenarios by 100 decision trees.",
    icon: Activity,
    accent: "text-rose-600 dark:text-rose-400",
  },
];

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function HomeMlShowcase() {
  const [mode, setMode] = useState<"ml" | "uniform">("ml");
  const activePath = mode === "ml" ? ML_SAFE_PATH : UNIFORM_PATH;

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 34, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.16 }}
        transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
        className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-4 shadow-sm sm:p-8 lg:p-10 dark:border-slate-800 dark:bg-slate-900/80"
      >
        <div className="grid items-center gap-7 lg:grid-cols-12 lg:gap-10">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT_EXPO }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-700 dark:text-amber-300">
              <Brain className="h-3.5 w-3.5" />
              Random Forest Cost Engine
            </div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Why Machine Learning Beats Shortest-Step Paths
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Classic unweighted search squeezes the robot directly between narrow walls
              just to save two steps. Our Random Forest Regressor scores every open cell
              so A* and UCS prefer safer, wider lanes automatically.
            </p>

            <div className="mt-6 space-y-3">
              {ML_FEATURES.map((feat, idx) => {
                const Icon = feat.icon;
                return (
                  <motion.div
                    key={feat.key}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.45,
                      delay: 0.12 + idx * 0.08,
                      ease: EASE_OUT_EXPO,
                    }}
                    className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-950/60"
                  >
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white shadow-xs dark:bg-slate-900">
                      <Icon className={`h-4 w-4 ${feat.accent}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          {feat.name}
                        </h3>
                        <span className="rounded-md bg-slate-200/80 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {feat.weight}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {feat.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.14, ease: EASE_OUT_EXPO }}
            className="lg:col-span-6"
          >
            <div className="rounded-2xl border border-slate-200/90 bg-slate-50/90 p-3.5 sm:rounded-3xl sm:p-5 dark:border-slate-800 dark:bg-slate-950/70">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  Interactive Route Comparison
                </span>
                <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
                  <button
                    type="button"
                    onClick={() => setMode("ml")}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                      mode === "ml"
                        ? "bg-emerald-600 text-white"
                        : "text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    With ML Cost Map
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("uniform")}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                      mode === "uniform"
                        ? "bg-rose-600 text-white"
                        : "text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Uniform (No ML)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-8 gap-1 sm:gap-1.5">
                {MINI_GRID.map((rowArr, r) =>
                  rowArr.map((cell, c) => {
                    const isWall = cell === 1;
                    const key = `${r},${c}`;
                    const isPath = activePath.has(key);
                    const risk = CELL_RISK[r][c];
                    const t = Math.min(1, Math.max(0, (risk - 2.1) / 7.1));
                    const heatBg =
                      !isWall && mode === "ml"
                        ? `hsla(${Math.round(142 - t * 142)}, 82%, 48%, ${isPath ? 0.55 : 0.25})`
                        : undefined;

                    return (
                      <motion.div
                        key={key}
                        layout
                        style={{ backgroundColor: heatBg }}
                        className={`flex aspect-square flex-col items-center justify-center rounded-lg border font-mono text-[8px] font-bold transition-all sm:rounded-xl sm:text-[10px] ${
                          isWall
                            ? "border-slate-700 bg-slate-800 text-slate-500"
                            : isPath
                              ? mode === "ml"
                                ? "border-emerald-500 text-emerald-950 ring-2 ring-emerald-400/70 dark:text-white"
                                : "border-rose-500 bg-rose-500/30 text-rose-900 ring-2 ring-rose-400/70 dark:text-rose-100"
                              : "border-slate-200/80 bg-white text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                        }`}
                      >
                        {!isWall && (
                          <span>{mode === "ml" ? risk.toFixed(1) : "1.0"}</span>
                        )}
                      </motion.div>
                    );
                  }),
                )}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Selected Strategy
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                    {mode === "ml"
                      ? "Wide Safe Corridor"
                      : "Tight High-Risk Alley"}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Actual Risk Cost
                  </p>
                  <p
                    className={`mt-0.5 font-mono text-sm font-extrabold ${
                      mode === "ml"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {mode === "ml" ? "32.1 (Optimal Safe)" : "49.6 (High Risk!)"}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <Link
                  href="/simulator"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 hover:text-sky-500 dark:text-sky-400"
                >
                  Test this preset live in 3D Simulator
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
