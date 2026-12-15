import type {
  AlgorithmComparisonItem,
  AlgorithmName,
  CompareResponse,
} from "@/types/api";

export interface AlgorithmScoreRow {
  algorithm: AlgorithmName;
  name: string;
  label: string;
  found: boolean;
  cost: number;
  steps: number;
  nodes: number;
  timeMs: number;
  costScore: number;
  efficiencyScore: number;
  speedScore: number;
  compactnessScore: number;
  overallScore: number;
}

export interface RadarPoint {
  metric: string;
  bfs: number;
  dfs: number;
  ucs: number;
  greedy: number;
  astar: number;
}

function normalizeInverse(value: number, min: number, max: number): number {
  if (!Number.isFinite(value) || value <= 0) {
    return 100;
  }
  if (Math.abs(max - min) < 0.00001) {
    return 100;
  }
  const ratio = (max - value) / (max - min);
  return Math.round(25 + Math.max(0, Math.min(1, ratio)) * 75);
}

export function computeAlgorithmScores(
  results: AlgorithmComparisonItem[],
): AlgorithmScoreRow[] {
  const found = results.filter((item) => item.found);
  const costs = found.map((item) => item.cost);
  const nodes = found.map((item) => item.nodes_explored);
  const times = found.map((item) => item.avg_time_ms);
  const steps = found.map((item) => item.path_length);

  const minCost = costs.length ? Math.min(...costs) : 0;
  const maxCost = costs.length ? Math.max(...costs) : 1;
  const minNodes = nodes.length ? Math.min(...nodes) : 0;
  const maxNodes = nodes.length ? Math.max(...nodes) : 1;
  const minTime = times.length ? Math.min(...times) : 0;
  const maxTime = times.length ? Math.max(...times) : 1;
  const minSteps = steps.length ? Math.min(...steps) : 0;
  const maxSteps = steps.length ? Math.max(...steps) : 1;

  return results.map((item) => {
    if (!item.found) {
      return {
        algorithm: item.algorithm,
        name: item.name,
        label: item.algorithm.toUpperCase(),
        found: false,
        cost: 0,
        steps: 0,
        nodes: item.nodes_explored,
        timeMs: Number(item.avg_time_ms.toFixed(4)),
        costScore: 0,
        efficiencyScore: 0,
        speedScore: 0,
        compactnessScore: 0,
        overallScore: 0,
      };
    }

    const costScore = normalizeInverse(item.cost, minCost, maxCost);
    const efficiencyScore = normalizeInverse(
      item.nodes_explored,
      minNodes,
      maxNodes,
    );
    const speedScore = normalizeInverse(item.avg_time_ms, minTime, maxTime);
    const compactnessScore = normalizeInverse(
      item.path_length,
      minSteps,
      maxSteps,
    );
    const overallScore = Math.round(
      costScore * 0.4 +
        efficiencyScore * 0.3 +
        speedScore * 0.15 +
        compactnessScore * 0.15,
    );

    return {
      algorithm: item.algorithm,
      name: item.name,
      label: item.algorithm.toUpperCase(),
      found: true,
      cost: Number(item.cost.toFixed(2)),
      steps: item.path_length,
      nodes: item.nodes_explored,
      timeMs: Number(item.avg_time_ms.toFixed(4)),
      costScore,
      efficiencyScore,
      speedScore,
      compactnessScore,
      overallScore,
    };
  });
}

export function buildRadarData(scores: AlgorithmScoreRow[]): RadarPoint[] {
  const byId = new Map<AlgorithmName, AlgorithmScoreRow>(
    scores.map((row) => [row.algorithm, row]),
  );

  const pick = (
    id: AlgorithmName,
    key: "costScore" | "efficiencyScore" | "speedScore" | "compactnessScore",
  ): number => byId.get(id)?.[key] ?? 0;

  return [
    {
      metric: "Cost Optimality",
      bfs: pick("bfs", "costScore"),
      dfs: pick("dfs", "costScore"),
      ucs: pick("ucs", "costScore"),
      greedy: pick("greedy", "costScore"),
      astar: pick("astar", "costScore"),
    },
    {
      metric: "Node Efficiency",
      bfs: pick("bfs", "efficiencyScore"),
      dfs: pick("dfs", "efficiencyScore"),
      ucs: pick("ucs", "efficiencyScore"),
      greedy: pick("greedy", "efficiencyScore"),
      astar: pick("astar", "efficiencyScore"),
    },
    {
      metric: "Execution Speed",
      bfs: pick("bfs", "speedScore"),
      dfs: pick("dfs", "speedScore"),
      ucs: pick("ucs", "speedScore"),
      greedy: pick("greedy", "speedScore"),
      astar: pick("astar", "speedScore"),
    },
    {
      metric: "Path Compactness",
      bfs: pick("bfs", "compactnessScore"),
      dfs: pick("dfs", "compactnessScore"),
      ucs: pick("ucs", "compactnessScore"),
      greedy: pick("greedy", "compactnessScore"),
      astar: pick("astar", "compactnessScore"),
    },
  ];
}

export function generateInsights(
  data: CompareResponse,
  useMlCostMap: boolean,
): string[] {
  const byId = new Map<AlgorithmName, AlgorithmComparisonItem>(
    data.results.map((item) => [item.algorithm, item]),
  );
  const insights: string[] = [];

  const astar = byId.get("astar");
  const ucs = byId.get("ucs");
  const bfs = byId.get("bfs");
  const greedy = byId.get("greedy");
  const dfs = byId.get("dfs");

  if (astar?.found && ucs?.found) {
    const savedNodes = ucs.nodes_explored - astar.nodes_explored;
    if (savedNodes > 0) {
      const pct = Math.round((savedNodes / ucs.nodes_explored) * 100);
      insights.push(
        `A* matched UCS's optimal cost (${astar.cost.toFixed(2)}) while expanding ${pct}% fewer nodes (${astar.nodes_explored} vs ${ucs.nodes_explored}).`,
      );
    } else {
      insights.push(
        `A* and UCS both achieved the exact optimal path cost (${astar.cost.toFixed(2)}).`,
      );
    }
  }

  if (useMlCostMap && astar?.found && bfs?.found && bfs.cost > astar.cost) {
    const savingsPct = Math.round(((bfs.cost - astar.cost) / bfs.cost) * 100);
    insights.push(
      `ML Cost Map enabled A* to reduce total traversal risk by ${savingsPct}% compared to unweighted BFS (${astar.cost.toFixed(2)} vs ${bfs.cost.toFixed(2)}).`,
    );
  }

  if (greedy?.found && astar?.found) {
    if (greedy.nodes_explored < astar.nodes_explored && greedy.cost > astar.cost) {
      insights.push(
        `Greedy explored fewer cells (${greedy.nodes_explored}) by heading straight to the goal, but paid ${(greedy.cost - astar.cost).toFixed(2)} extra path cost.`,
      );
    }
  }

  if (dfs?.found && bfs?.found && dfs.path_length > bfs.path_length) {
    insights.push(
      `DFS produced a non-optimal detour of ${dfs.path_length} steps compared to BFS's shortest ${bfs.path_length} steps.`,
    );
  }

  if (insights.length === 0) {
    insights.push(
      "All reachable algorithms completed the scenario cleanly. Try enabling ML Cost Map or switching to Tight vs Wide Lane to amplify cost differences.",
    );
  }

  return insights;
}

export function downloadBenchmarkCsv(data: CompareResponse): void {
  const header = [
    "algorithm",
    "name",
    "found",
    "path_length",
    "cost",
    "nodes_explored",
    "avg_time_ms",
  ];
  const rows = data.results.map((item) => [
    item.algorithm,
    `"${item.name}"`,
    String(item.found),
    String(item.path_length),
    item.cost.toFixed(4),
    String(item.nodes_explored),
    item.avg_time_ms.toFixed(4),
  ]);
  const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "robot-navigation-benchmark.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export function downloadBenchmarkJson(data: CompareResponse): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "robot-navigation-benchmark.json";
  link.click();
  URL.revokeObjectURL(url);
}
