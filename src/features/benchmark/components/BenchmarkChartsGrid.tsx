"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  Compass,
  Crosshair,
  Gauge,
  PieChart as PieChartIcon,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";

import { useTheme } from "@/components/layout/ThemeProvider";
import {
  type AlgorithmScoreRow,
  buildRadarData,
} from "@/features/benchmark/utils/analytics";
import { ALGORITHM_COLORS } from "@/lib/constants/navigation";
import type { AlgorithmName } from "@/types/api";

interface BenchmarkChartsGridProps {
  scores: AlgorithmScoreRow[];
}

export function BenchmarkChartsGrid({ scores }: BenchmarkChartsGridProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const radarData = useMemo(() => buildRadarData(scores), [scores]);

  const rankedScores = useMemo(
    () => [...scores].sort((a, b) => b.overallScore - a.overallScore),
    [scores],
  );

  const scatterData = useMemo(
    () =>
      scores
        .filter((row) => row.found)
        .map((row) => ({
          id: row.algorithm,
          label: row.label,
          nodes: row.nodes,
          cost: row.cost,
          timeMs: Math.max(0.01, row.timeMs),
        })),
    [scores],
  );

  const donutData = useMemo(
    () =>
      scores.map((row) => ({
        id: row.algorithm,
        name: row.label,
        value: Math.max(1, row.nodes),
      })),
    [scores],
  );

  const axisColor = isDark ? "#94a3b8" : "#475569";
  const gridStroke = isDark ? "#1e293b" : "#e2e8f0";
  const tooltipStyle = {
    backgroundColor: isDark ? "#0f172a" : "#ffffff",
    borderColor: isDark ? "#334155" : "#e2e8f0",
    borderRadius: "12px",
    fontSize: "12px",
    color: isDark ? "#f8fafc" : "#0f172a",
  };
  const tooltipItemStyle = {
    color: isDark ? "#f8fafc" : "#0f172a",
    fontWeight: 600,
  };
  const tooltipLabelStyle = {
    color: isDark ? "#e2e8f0" : "#0f172a",
    fontWeight: 700,
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="min-w-0 rounded-3xl border border-slate-200/90 bg-white/90 p-3.5 shadow-xs sm:p-5 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900/80"
      >
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Compass className="h-4 w-4 text-sky-500" />
              Multi-Axis Capability Radar
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Normalized 0–100 comparison across Optimality, Efficiency, Speed & Compactness
            </p>
          </div>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData} outerRadius="72%">
              <PolarGrid stroke={gridStroke} />
              <PolarAngleAxis
                dataKey="metric"
                tick={{ fill: axisColor, fontSize: 11, fontWeight: 600 }}
              />
              <PolarRadiusAxis
                angle={30}
                domain={[0, 100]}
                tick={{ fill: axisColor, fontSize: 10 }}
              />
              {(["astar", "ucs", "greedy", "bfs", "dfs"] as AlgorithmName[]).map(
                (algo) => (
                  <Radar
                    key={algo}
                    name={algo.toUpperCase()}
                    dataKey={algo}
                    stroke={ALGORITHM_COLORS[algo]}
                    fill={ALGORITHM_COLORS[algo]}
                    fillOpacity={algo === "astar" ? 0.24 : 0.08}
                    strokeWidth={algo === "astar" ? 2.5 : 1.7}
                  />
                ),
              )}
              <Legend wrapperStyle={{ fontSize: "11px" }} />
              <Tooltip
                contentStyle={tooltipStyle}
                itemStyle={tooltipItemStyle}
                labelStyle={tooltipLabelStyle}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.05 }}
        className="min-w-0 rounded-3xl border border-slate-200/90 bg-white/90 p-3.5 shadow-xs sm:p-5 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900/80"
      >
        <div className="mb-3">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Crosshair className="h-4 w-4 text-emerald-500" />
            Pareto Efficiency Frontier (Nodes vs. Path Cost)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Bottom-left corner represents the ideal balance: lowest path cost with minimal node expansion
          </p>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 14, right: 20, bottom: 10, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis
                type="number"
                dataKey="nodes"
                name="Explored Nodes"
                stroke={axisColor}
                fontSize={11}
                label={{
                  value: "Explored Nodes",
                  position: "insideBottom",
                  offset: -5,
                  fill: axisColor,
                  fontSize: 11,
                }}
              />
              <YAxis
                type="number"
                dataKey="cost"
                name="Path Cost"
                stroke={axisColor}
                fontSize={11}
              />
              <ZAxis type="number" dataKey="timeMs" range={[120, 420]} name="Time (ms)" />
              <Tooltip
                cursor={{ strokeDasharray: "3 3" }}
                contentStyle={tooltipStyle}
                itemStyle={tooltipItemStyle}
                labelStyle={tooltipLabelStyle}
              />
              <Scatter name="Algorithms" data={scatterData}>
                {scatterData.map((entry) => (
                  <Cell
                    key={entry.id}
                    fill={ALGORITHM_COLORS[entry.id]}
                  />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 flex flex-wrap justify-center gap-3 text-[11px] font-semibold">
          {scatterData.map((pt) => (
            <span
              key={pt.id}
              className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300"
            >
              <span
                style={{ backgroundColor: ALGORITHM_COLORS[pt.id] }}
                className="h-2.5 w-2.5 rounded-full"
              />
              {pt.label}: ({pt.nodes} nodes, {pt.cost} cost)
            </span>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="min-w-0 rounded-3xl border border-slate-200/90 bg-white/90 p-3.5 shadow-xs sm:p-5 lg:col-span-8 dark:border-slate-800 dark:bg-slate-900/80"
      >
        <div className="mb-3">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <TrendingUp className="h-4 w-4 text-amber-500" />
            Cost & Path Length vs. Explored Nodes (Dual-Axis Composed)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Bars show Path Cost and Steps on the left axis; line tracks Explored Nodes on the right axis
          </p>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={scores}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="label" stroke={axisColor} fontSize={11} />
              <YAxis yAxisId="left" stroke={axisColor} fontSize={11} />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#06b6d4"
                fontSize={11}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                itemStyle={tooltipItemStyle}
                labelStyle={tooltipLabelStyle}
              />
              <Legend wrapperStyle={{ fontSize: "11px" }} />
              <Bar
                yAxisId="left"
                dataKey="cost"
                name="Path Cost"
                fill="#10b981"
                radius={[6, 6, 0, 0]}
              />
              <Bar
                yAxisId="left"
                dataKey="steps"
                name="Path Steps"
                fill="#f59e0b"
                radius={[6, 6, 0, 0]}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="nodes"
                name="Explored Nodes"
                stroke="#06b6d4"
                strokeWidth={3}
                dot={{ r: 5, fill: "#06b6d4" }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.15 }}
        className="min-w-0 rounded-3xl border border-slate-200/90 bg-white/90 p-3.5 shadow-xs sm:p-5 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900/80"
      >
        <div className="mb-3">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <PieChartIcon className="h-4 w-4 text-violet-500" />
            Search Space Share (Explored Nodes)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Proportion of total grid expansions performed by each algorithm
          </p>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={donutData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="48%"
                innerRadius={56}
                outerRadius={88}
                paddingAngle={4}
              >
                {donutData.map((entry) => (
                  <Cell
                    key={entry.id}
                    fill={ALGORITHM_COLORS[entry.id]}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={tooltipStyle}
                itemStyle={tooltipItemStyle}
                labelStyle={tooltipLabelStyle}
              />
              <Legend wrapperStyle={{ fontSize: "11px" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
        className="min-w-0 rounded-3xl border border-slate-200/90 bg-white/90 p-3.5 shadow-xs sm:p-5 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900/80"
      >
        <div className="mb-3">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Activity className="h-4 w-4 text-cyan-500" />
            Execution Latency Profile (Avg ms)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Averaged runtime across repeated runs on the shared map
          </p>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={scores}>
              <defs>
                <linearGradient id="timeAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.55} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.04} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="label" stroke={axisColor} fontSize={11} />
              <YAxis stroke={axisColor} fontSize={11} />
              <Tooltip
                contentStyle={tooltipStyle}
                itemStyle={tooltipItemStyle}
                labelStyle={tooltipLabelStyle}
              />
              <Area
                type="monotone"
                dataKey="timeMs"
                name="Avg Time (ms)"
                stroke="#0ea5e9"
                strokeWidth={2.5}
                fill="url(#timeAreaGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.25 }}
        className="min-w-0 rounded-3xl border border-slate-200/90 bg-white/90 p-3.5 shadow-xs sm:p-5 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900/80"
      >
        <div className="mb-3">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Gauge className="h-4 w-4 text-emerald-500" />
            Composite Efficiency Score Ranking (0–100)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Weighted score: 40% Cost Optimality · 30% Node Efficiency · 15% Speed · 15% Compactness
          </p>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={rankedScores}
              layout="vertical"
              margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis type="number" domain={[0, 100]} stroke={axisColor} fontSize={11} />
              <YAxis
                type="category"
                dataKey="label"
                stroke={axisColor}
                fontSize={11}
                width={64}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                itemStyle={tooltipItemStyle}
                labelStyle={tooltipLabelStyle}
              />
              <Bar
                dataKey="overallScore"
                name="Efficiency Score"
                radius={[0, 8, 8, 0]}
                barSize={24}
              >
                {rankedScores.map((entry) => (
                  <Cell
                    key={entry.algorithm}
                    fill={ALGORITHM_COLORS[entry.algorithm]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  );
}
