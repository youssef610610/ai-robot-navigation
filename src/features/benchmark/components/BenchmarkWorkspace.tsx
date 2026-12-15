"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertCircle,
  Award,
  Brain,
  Clock,
  Compass,
  Download,
  Footprints,
  GitBranch,
  Lightbulb,
  Play,
  Route,
  Shuffle,
  Trophy,
} from "lucide-react";

import { BenchmarkChartsGrid } from "@/features/benchmark/components/BenchmarkChartsGrid";
import { MultiPathVisualizer } from "@/features/benchmark/components/MultiPathVisualizer";
import {
  computeAlgorithmScores,
  downloadBenchmarkCsv,
  downloadBenchmarkJson,
  generateInsights,
} from "@/features/benchmark/utils/analytics";
import { useNavigationStore } from "@/features/simulator/store/useNavigationStore";
import { ApiClientError, navigationApi } from "@/lib/api/client";
import { ALGORITHM_COLORS, GRID_PRESETS } from "@/lib/constants/navigation";
import { formatNumber } from "@/lib/utils/grid";
import type { AlgorithmName, CompareResponse } from "@/types/api";

export function BenchmarkWorkspace() {
  const grid = useNavigationStore((state) => state.grid);
  const start = useNavigationStore((state) => state.start);
  const goal = useNavigationStore((state) => state.goal);
  const useMlCostMap = useNavigationStore((state) => state.useMlCostMap);
  const setUseMlCostMap = useNavigationStore((state) => state.setUseMlCostMap);
  const loadPreset = useNavigationStore((state) => state.loadPreset);
  const randomizeMap = useNavigationStore((state) => state.randomizeMap);

  const [repetitions, setRepetitions] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<CompareResponse | null>(null);
  const [selectedAlgo, setSelectedAlgo] = useState<AlgorithmName>("astar");

  const runComparison = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await navigationApi.compareAlgorithms({
        grid,
        start,
        goal,
        use_ml_cost_map: useMlCostMap,
        repetitions,
      });
      setData(response);
      if (response.summary.lowest_cost_algorithm) {
        setSelectedAlgo(response.summary.lowest_cost_algorithm);
      }
    } catch (err) {
      const message =
        err instanceof ApiClientError ? err.message : "Failed to run benchmark.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [grid, start, goal, useMlCostMap, repetitions]);

  useEffect(() => {
    void runComparison();
  }, [runComparison]);

  const scores = useMemo(
    () => (data ? computeAlgorithmScores(data.results) : []),
    [data],
  );

  const insights = useMemo(
    () => (data ? generateInsights(data, useMlCostMap) : []),
    [data, useMlCostMap],
  );

  const scoreById = useMemo(
    () => new Map(scores.map((row) => [row.algorithm, row])),
    [scores],
  );

  const overallWinner = useMemo(() => {
    const found = scores.filter((s) => s.found);
    if (found.length === 0) {
      return null;
    }
    return found.reduce((best, cur) =>
      cur.overallScore > best.overallScore ? cur : best,
    );
  }, [scores]);

  const shortestStepsWinner = useMemo(() => {
    if (!data) {
      return null;
    }
    const found = data.results.filter((r) => r.found);
    if (found.length === 0) {
      return null;
    }
    return found.reduce((best, cur) =>
      cur.path_length < best.path_length ? cur : best,
    );
  }, [data]);

  const maxCost = useMemo(
    () => Math.max(1, ...(data?.results.map((r) => r.cost) ?? [1])),
    [data],
  );
  const maxNodes = useMemo(
    () => Math.max(1, ...(data?.results.map((r) => r.nodes_explored) ?? [1])),
    [data],
  );

  return (
    <div className="mx-auto flex max-w-[1440px] flex-col gap-3.5 px-4 py-3 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2 rounded-2xl border border-slate-200/90 bg-white/90 px-4 py-2.5 shadow-xs dark:border-slate-800 dark:bg-slate-900/80">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl dark:text-white">
              Benchmark & Analytics Studio
            </h1>
            <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {grid.length}×{grid[0]?.length ?? 0}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {data && (
              <>
                <button
                  type="button"
                  onClick={() => downloadBenchmarkCsv(data)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-sky-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <Download className="h-3 w-3" />
                  CSV
                </button>
                <button
                  type="button"
                  onClick={() => downloadBenchmarkJson(data)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-sky-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <Download className="h-3 w-3" />
                  JSON
                </button>
              </>
            )}
            <Link
              href="/simulator"
              className="inline-flex items-center gap-1 rounded-xl border border-sky-300 bg-sky-50 px-3 py-1.5 text-[11px] font-bold text-sky-700 hover:bg-sky-100 dark:border-sky-500/40 dark:bg-sky-500/10 dark:text-sky-300"
            >
              <Compass className="h-3.5 w-3.5" />
              Edit in 3D
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-2 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            {GRID_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => loadPreset(preset.id)}
                className="rounded-lg border border-slate-200 bg-slate-50/80 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-sky-400 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300"
              >
                {preset.name}
              </button>
            ))}
            <button
              type="button"
              onClick={() => randomizeMap(0.24)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50/80 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-violet-400 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300"
            >
              <Shuffle className="h-3 w-3" />
              Random
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50/80 px-2.5 py-1 text-[11px] font-semibold dark:border-slate-800 dark:bg-slate-950/60">
              <Brain className="h-3.5 w-3.5 text-amber-500" />
              <span>ML Costs</span>
              <input
                type="checkbox"
                checked={useMlCostMap}
                onChange={(event) => setUseMlCostMap(event.target.checked)}
              />
            </label>

            <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50/80 px-2.5 py-1 text-[11px] font-semibold dark:border-slate-800 dark:bg-slate-950/60">
              <span>Runs</span>
              <input
                type="number"
                min={1}
                max={50}
                value={repetitions}
                onChange={(event) =>
                  setRepetitions(
                    Math.max(1, Math.min(50, Number(event.target.value) || 1)),
                  )
                }
                className="w-11 rounded border border-slate-200 bg-white px-1 py-0.5 text-center font-mono text-[11px] dark:border-slate-700 dark:bg-slate-800"
              />
            </label>

            <button
              type="button"
              onClick={() => void runComparison()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-600 to-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm shadow-sky-500/20 disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" />
              {loading ? "Running..." : "Run Benchmark"}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {data && (
        <>
          <div className="grid items-stretch gap-5 lg:grid-cols-12">
            <div className="order-2 flex min-w-0 flex-col gap-3.5 lg:order-1 lg:col-span-4">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between rounded-2xl border border-emerald-200/90 bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-sky-500/10 px-4 py-3.5 shadow-xs dark:border-emerald-500/30"
              >
                <div>
                  <p className="text-[11px] font-bold tracking-wider text-emerald-700 uppercase dark:text-emerald-300">
                    Best Overall Efficiency Winner
                  </p>
                  <div className="mt-0.5 flex items-baseline gap-2.5">
                    <span className="font-mono text-2xl font-extrabold uppercase text-emerald-600 dark:text-emerald-400">
                      {overallWinner?.algorithm ?? "N/A"}
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-600 dark:text-slate-300">
                      {overallWinner ? `${overallWinner.overallScore} / 100 pts` : "—"}
                    </span>
                  </div>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/90 shadow-xs dark:bg-slate-900/90">
                  <Award className="h-6 w-6 text-emerald-500" />
                </div>
              </motion.div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  {
                    title: "Lowest Cost",
                    winner: data.summary.lowest_cost_algorithm,
                    detail: data.summary.lowest_cost_algorithm
                      ? formatNumber(
                          scoreById.get(data.summary.lowest_cost_algorithm)?.cost ?? 0,
                          2,
                        )
                      : "—",
                    icon: Route,
                    accent: "text-amber-600 dark:text-amber-400",
                  },
                  {
                    title: "Fewest Nodes",
                    winner: data.summary.fewest_nodes_algorithm,
                    detail: data.summary.fewest_nodes_algorithm
                      ? `${scoreById.get(data.summary.fewest_nodes_algorithm)?.nodes ?? 0} cells`
                      : "—",
                    icon: GitBranch,
                    accent: "text-violet-600 dark:text-violet-400",
                  },
                  {
                    title: "Fastest Avg",
                    winner: data.summary.fastest_algorithm,
                    detail: data.summary.fastest_algorithm
                      ? `${formatNumber(
                          scoreById.get(data.summary.fastest_algorithm)?.timeMs ?? 0,
                          3,
                        )} ms`
                      : "—",
                    icon: Clock,
                    accent: "text-sky-600 dark:text-sky-400",
                  },
                  {
                    title: "Shortest Steps",
                    winner: shortestStepsWinner?.algorithm ?? null,
                    detail: shortestStepsWinner
                      ? `${shortestStepsWinner.path_length} steps`
                      : "—",
                    icon: Footprints,
                    accent: "text-cyan-600 dark:text-cyan-400",
                  },
                ].map((card, idx) => {
                  const Icon = card.icon;
                  return (
                    <motion.div
                      key={card.title}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, delay: idx * 0.04 }}
                      className="rounded-2xl border border-slate-200/90 bg-white/90 px-3.5 py-3 shadow-xs dark:border-slate-800 dark:bg-slate-900/80"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {card.title}
                        </span>
                        <Icon className={`h-3.5 w-3.5 ${card.accent}`} />
                      </div>
                      <div className="mt-1 flex items-baseline justify-between gap-2">
                        <span
                          className={`font-mono text-lg font-extrabold uppercase ${card.accent}`}
                        >
                          {card.winner ?? "N/A"}
                        </span>
                        <span className="font-mono text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                          {card.detail}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              <div className="flex-1 rounded-2xl border border-sky-200/80 bg-gradient-to-br from-sky-500/10 via-white to-violet-500/10 p-4 dark:border-sky-500/25 dark:from-sky-500/10 dark:via-slate-900/80 dark:to-violet-500/10">
                <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-sky-700 uppercase dark:text-sky-300">
                  <Lightbulb className="h-3.5 w-3.5" />
                  Key Scientific Takeaways
                </div>
                <div className="space-y-2">
                  {insights.map((text, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2 rounded-xl bg-white/80 px-3 py-2 text-xs leading-relaxed text-slate-700 shadow-2xs dark:bg-slate-950/60 dark:text-slate-200"
                    >
                      <Trophy className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      <span>{text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="order-1 min-w-0 lg:order-2 lg:col-span-8">
              <MultiPathVisualizer
                grid={grid}
                start={start}
                goal={goal}
                costMap={data.cost_map}
                results={data.results}
                selectedAlgo={selectedAlgo}
                onSelectAlgo={setSelectedAlgo}
              />
            </div>
          </div>

          <BenchmarkChartsGrid scores={scores} />

          <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white/90 shadow-xs dark:border-slate-800 dark:bg-slate-900/80">
            <div className="border-b border-slate-200/80 px-5 py-4 dark:border-slate-800">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Executive Performance Matrix
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click any row to spotlight that algorithm inside the Visual Route Studio.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="bg-slate-50/80 text-xs uppercase text-slate-500 dark:bg-slate-950/60 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3.5">Algorithm</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Steps</th>
                    <th className="px-4 py-3.5">Path Cost</th>
                    <th className="px-4 py-3.5">Explored Nodes</th>
                    <th className="px-4 py-3.5">Avg Time</th>
                    <th className="px-5 py-3.5">Efficiency Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                  {data.results.map((item) => {
                    const isSelected = selectedAlgo === item.algorithm;
                    const isBestCost =
                      data.summary.lowest_cost_algorithm === item.algorithm;
                    const isOverall = overallWinner?.algorithm === item.algorithm;
                    const scoreRow = scoreById.get(item.algorithm);
                    const costBarPct = Math.min(100, (item.cost / maxCost) * 100);
                    const nodesBarPct = Math.min(
                      100,
                      (item.nodes_explored / maxNodes) * 100,
                    );

                    return (
                      <tr
                        key={item.algorithm}
                        onClick={() => setSelectedAlgo(item.algorithm)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? "bg-sky-500/10"
                            : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                        }`}
                      >
                        <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              style={{
                                backgroundColor: ALGORITHM_COLORS[item.algorithm],
                              }}
                              className="h-2.5 w-2.5 rounded-full"
                            />
                            <span className="font-mono uppercase">{item.algorithm}</span>
                            {isOverall && (
                              <span className="rounded-md bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-bold text-sky-700 dark:text-sky-300">
                                TOP SCORE
                              </span>
                            )}
                            {isBestCost && (
                              <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                                OPTIMAL
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                              item.found
                                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                            }`}
                          >
                            {item.found ? "Found" : "Blocked"}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-mono font-semibold">
                          {item.path_length}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-col gap-1">
                            <span className="font-mono font-bold">
                              {formatNumber(item.cost, 2)}
                            </span>
                            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                              <div
                                style={{
                                  width: `${costBarPct}%`,
                                  backgroundColor: ALGORITHM_COLORS[item.algorithm],
                                }}
                                className="h-full rounded-full"
                              />
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-col gap-1">
                            <span className="font-mono font-semibold">
                              {item.nodes_explored}
                            </span>
                            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                              <div
                                style={{ width: `${nodesBarPct}%` }}
                                className="h-full rounded-full bg-cyan-500"
                              />
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-mono">
                          {formatNumber(item.avg_time_ms, 3)} ms
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <span className="w-8 font-mono text-xs font-extrabold text-slate-900 dark:text-white">
                              {scoreRow?.overallScore ?? 0}
                            </span>
                            <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                              <div
                                style={{
                                  width: `${scoreRow?.overallScore ?? 0}%`,
                                  backgroundColor: ALGORITHM_COLORS[item.algorithm],
                                }}
                                className="h-full rounded-full"
                              />
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
