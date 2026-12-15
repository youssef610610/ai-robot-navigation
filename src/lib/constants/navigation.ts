import type { AlgorithmInfo, AlgorithmName, Grid, Position } from "@/types/api";

export const DEFAULT_ALGORITHMS: AlgorithmInfo[] = [
  {
    id: "astar",
    name: "A* Search",
    description:
      "Combines cumulative path cost and an admissible Manhattan heuristic for optimal weighted navigation.",
    weighted: true,
    optimal: true,
    heuristic: true,
  },
  {
    id: "ucs",
    name: "Uniform-Cost Search (UCS)",
    description:
      "Expands the lowest cumulative path cost first and guarantees optimal cost on weighted grids.",
    weighted: true,
    optimal: true,
    heuristic: false,
  },
  {
    id: "greedy",
    name: "Greedy Best-First Search",
    description:
      "Expands nodes closest to the goal using Manhattan distance; very fast but not optimal.",
    weighted: false,
    optimal: false,
    heuristic: true,
  },
  {
    id: "bfs",
    name: "Breadth-First Search (BFS)",
    description:
      "Explores level by level and guarantees the minimum number of steps on unweighted grids.",
    weighted: false,
    optimal: true,
    heuristic: false,
  },
  {
    id: "dfs",
    name: "Depth-First Search (DFS)",
    description:
      "Explores deep along each branch before backtracking; low memory footprint but not optimal.",
    weighted: false,
    optimal: false,
    heuristic: false,
  },
];

export const ALGORITHM_COLORS: Record<AlgorithmName, string> = {
  bfs: "#38bdf8",
  dfs: "#a78bfa",
  ucs: "#f59e0b",
  greedy: "#fb7185",
  astar: "#10b981",
};

export interface GridPreset {
  id: string;
  name: string;
  description: string;
  grid: Grid;
  start: Position;
  goal: Position;
}

export const GRID_PRESETS: GridPreset[] = [
  {
    id: "warehouse",
    name: "Warehouse Aisles",
    description: "Structured storage racks with wide and narrow lanes.",
    start: [0, 0],
    goal: [11, 15],
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0],
      [0, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 1, 0, 0, 1, 0],
      [0, 1, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
      [0, 1, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0],
      [0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 0],
      [0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
      [0, 1, 1, 1, 0, 0, 1, 1, 1, 1, 0, 1, 1, 0, 1, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0],
      [0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0],
    ],
  },
  {
    id: "corridor",
    name: "Tight vs Wide Lane",
    description: "Highlights how ML Cost Map avoids narrow high-risk corridors.",
    start: [5, 0],
    goal: [5, 13],
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0],
      [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0],
      [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    ],
  },
  {
    id: "maze",
    name: "Serpentine Maze",
    description: "Challenging winding walls to compare BFS, DFS, Greedy, and A*.",
    start: [0, 0],
    goal: [9, 13],
    grid: [
      [0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0],
      [1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0],
      [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0],
      [0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0],
      [0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0],
      [0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1],
      [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
      [0, 1, 1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0, 0],
    ],
  },
  {
    id: "open",
    name: "Open Lab Floor",
    description: "Clean blank grid for freehand obstacle sketching.",
    start: [1, 1],
    goal: [10, 14],
    grid: Array.from({ length: 12 }, () => Array.from({ length: 16 }, () => 0)),
  },
];
