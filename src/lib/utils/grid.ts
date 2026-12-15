import type { CostMap, Grid, Position } from "@/types/api";

export function cloneGrid(grid: Grid): Grid {
  return grid.map((row) => [...row]);
}

export function samePos(a: Position | null, b: Position | null): boolean {
  if (!a || !b) {
    return false;
  }
  return a[0] === b[0] && a[1] === b[1];
}

export function posKey(row: number, col: number): string {
  return `${row},${col}`;
}

export function createEmptyGrid(rows: number, cols: number): Grid {
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => 0));
}

export function resizeGrid(
  current: Grid,
  newRows: number,
  newCols: number,
  start: Position,
  goal: Position,
): { grid: Grid; start: Position; goal: Position } {
  const nextGrid = Array.from({ length: newRows }, (_, r) =>
    Array.from({ length: newCols }, (_, c) =>
      r < current.length && c < current[0].length ? current[r][c] : 0,
    ),
  );

  const clampedStart: Position = [
    Math.min(start[0], newRows - 1),
    Math.min(start[1], newCols - 1),
  ];
  let clampedGoal: Position = [
    Math.min(goal[0], newRows - 1),
    Math.min(goal[1], newCols - 1),
  ];

  if (samePos(clampedStart, clampedGoal)) {
    clampedGoal = [newRows - 1, newCols - 1];
    if (samePos(clampedStart, clampedGoal)) {
      clampedGoal = [0, Math.max(0, newCols - 1)];
    }
  }

  nextGrid[clampedStart[0]][clampedStart[1]] = 0;
  nextGrid[clampedGoal[0]][clampedGoal[1]] = 0;

  return {
    grid: nextGrid,
    start: clampedStart,
    goal: clampedGoal,
  };
}

export function generateRandomObstacles(
  rows: number,
  cols: number,
  start: Position,
  goal: Position,
  density = 0.24,
): Grid {
  const grid = createEmptyGrid(rows, cols);
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (samePos([r, c], start) || samePos([r, c], goal)) {
        continue;
      }
      grid[r][c] = Math.random() < density ? 1 : 0;
    }
  }
  return grid;
}

export function getCostStats(grid: Grid, costMap: CostMap | null): {
  min: number;
  max: number;
  avg: number;
} {
  if (!costMap) {
    return { min: 0, max: 0, avg: 0 };
  }
  const values: number[] = [];
  for (let r = 0; r < grid.length; r += 1) {
    for (let c = 0; c < grid[0].length; c += 1) {
      if (grid[r][c] === 0 && costMap[r]?.[c] !== undefined) {
        values.push(costMap[r][c]);
      }
    }
  }
  if (values.length === 0) {
    return { min: 0, max: 0, avg: 0 };
  }
  const min = Math.min(...values);
  const max = Math.max(...values);
  const avg = values.reduce((acc, v) => acc + v, 0) / values.length;
  return { min, max, avg };
}

export function getHeatmapBackground(
  cost: number,
  min: number,
  max: number,
  isDark: boolean,
): string {
  const span = max - min;
  const ratio = span <= 0.0001 ? 0.5 : Math.max(0, Math.min(1, (cost - min) / span));
  const hue = Math.round(142 - ratio * 142);
  const saturation = isDark ? 78 : 86;
  const lightness = isDark ? 34 + ratio * 10 : 76 - ratio * 22;
  return `hsl(${hue} ${saturation}% ${lightness}%)`;
}

export function formatNumber(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) {
    return "0";
  }
  return value.toFixed(decimals);
}
