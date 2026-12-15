"use client";

import { create } from "zustand";

import { GRID_PRESETS } from "@/lib/constants/navigation";
import {
  cloneGrid,
  createEmptyGrid,
  generateRandomObstacles,
  resizeGrid,
  samePos,
} from "@/lib/utils/grid";
import type {
  AlgorithmName,
  CostMap,
  Grid,
  Position,
  SearchResponse,
} from "@/types/api";

export type DrawTool = "obstacle" | "erase" | "start" | "goal";

export type PlaybackPhase = "idle" | "exploring" | "moving" | "paused" | "completed";

export interface ReplanEvent {
  id: number;
  obstacle: Position;
  robotAt: Position;
  foundNewPath: boolean;
  newCost: number;
  timestamp: string;
}

interface NavigationState {
  grid: Grid;
  start: Position;
  goal: Position;
  algorithm: AlgorithmName;
  useMlCostMap: boolean;
  showHeatmap: boolean;
  showCostValues: boolean;
  tool: DrawTool;
  speedMs: number;

  costMap: CostMap | null;
  searchResult: SearchResponse | null;
  phase: PlaybackPhase;
  exploredStep: number;
  robotPathIndex: number;
  robotPosition: Position;
  replanCount: number;
  replanEvents: ReplanEvent[];
  loading: boolean;
  error: string | null;

  setAlgorithm: (algorithm: AlgorithmName) => void;
  setUseMlCostMap: (enabled: boolean) => void;
  setShowHeatmap: (show: boolean) => void;
  setShowCostValues: (show: boolean) => void;
  setTool: (tool: DrawTool) => void;
  setSpeedMs: (ms: number) => void;
  setCostMap: (costMap: CostMap | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  applyCellEdit: (row: number, col: number, toolOverride?: DrawTool) => void;
  loadPreset: (presetId: string) => void;
  loadExternalGrid: (grid: Grid, start?: Position, goal?: Position) => void;
  resizeMap: (rows: number, cols: number) => void;
  randomizeMap: (density?: number) => void;
  clearObstacles: () => void;
  resetSimulation: () => void;

  setSearchResult: (result: SearchResponse, startPlayback: boolean) => void;
  setPhase: (phase: PlaybackPhase) => void;
  setExploredStep: (step: number) => void;
  setRobotPathIndex: (index: number, position: Position) => void;
  applyReplanUpdate: (params: {
    grid: Grid;
    robotPosition: Position;
    searchResult: SearchResponse;
    obstacle: Position;
  }) => void;
}

const initialPreset = GRID_PRESETS[0];

export const useNavigationStore = create<NavigationState>((set, get) => ({
  grid: cloneGrid(initialPreset.grid),
  start: [...initialPreset.start],
  goal: [...initialPreset.goal],
  algorithm: "astar",
  useMlCostMap: true,
  showHeatmap: true,
  showCostValues: false,
  tool: "obstacle",
  speedMs: 55,

  costMap: null,
  searchResult: null,
  phase: "idle",
  exploredStep: 0,
  robotPathIndex: 0,
  robotPosition: [...initialPreset.start],
  replanCount: 0,
  replanEvents: [],
  loading: false,
  error: null,

  setAlgorithm: (algorithm) => set({ algorithm }),
  setUseMlCostMap: (useMlCostMap) =>
    set((state) => ({
      useMlCostMap,
      costMap: useMlCostMap ? state.costMap : null,
    })),
  setShowHeatmap: (showHeatmap) => set({ showHeatmap }),
  setShowCostValues: (showCostValues) => set({ showCostValues }),
  setTool: (tool) => set({ tool }),
  setSpeedMs: (speedMs) => set({ speedMs }),
  setCostMap: (costMap) => set({ costMap }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  applyCellEdit: (row, col, toolOverride) => {
    const state = get();
    const activeTool = toolOverride ?? state.tool;
    const pos: Position = [row, col];
    const nextGrid = cloneGrid(state.grid);

    if (activeTool === "start") {
      if (samePos(pos, state.goal)) {
        return;
      }
      nextGrid[row][col] = 0;
      set({
        grid: nextGrid,
        start: pos,
        robotPosition: pos,
        searchResult: null,
        phase: "idle",
        exploredStep: 0,
        robotPathIndex: 0,
        error: null,
      });
      return;
    }

    if (activeTool === "goal") {
      if (samePos(pos, state.start)) {
        return;
      }
      nextGrid[row][col] = 0;
      set({
        grid: nextGrid,
        goal: pos,
        searchResult: null,
        phase: "idle",
        exploredStep: 0,
        robotPathIndex: 0,
        error: null,
      });
      return;
    }

    if (samePos(pos, state.start) || samePos(pos, state.goal)) {
      return;
    }

    const targetValue = activeTool === "obstacle" ? 1 : 0;
    if (nextGrid[row][col] === targetValue) {
      return;
    }

    nextGrid[row][col] = targetValue;
    set({
      grid: nextGrid,
      costMap: null,
      searchResult: null,
      phase: "idle",
      exploredStep: 0,
      robotPathIndex: 0,
      robotPosition: [...state.start],
      replanCount: 0,
      replanEvents: [],
      error: null,
    });
  },

  loadPreset: (presetId) => {
    const preset =
      GRID_PRESETS.find((item) => item.id === presetId) ?? GRID_PRESETS[0];
    set({
      grid: cloneGrid(preset.grid),
      start: [...preset.start],
      goal: [...preset.goal],
      robotPosition: [...preset.start],
      costMap: null,
      searchResult: null,
      phase: "idle",
      exploredStep: 0,
      robotPathIndex: 0,
      replanCount: 0,
      replanEvents: [],
      error: null,
    });
  },

  loadExternalGrid: (grid, start, goal) => {
    const rows = grid.length;
    const cols = grid[0]?.length ?? 0;
    if (rows === 0 || cols === 0) {
      return;
    }
    const nextGrid = cloneGrid(grid);
    const nextStart: Position = start ?? [0, 0];
    const nextGoal: Position = goal ?? [rows - 1, cols - 1];
    nextGrid[nextStart[0]][nextStart[1]] = 0;
    nextGrid[nextGoal[0]][nextGoal[1]] = 0;

    set({
      grid: nextGrid,
      start: nextStart,
      goal: nextGoal,
      robotPosition: nextStart,
      costMap: null,
      searchResult: null,
      phase: "idle",
      exploredStep: 0,
      robotPathIndex: 0,
      replanCount: 0,
      replanEvents: [],
      error: null,
    });
  },

  resizeMap: (rows, cols) => {
    const state = get();
    const clampedRows = Math.max(4, Math.min(30, rows));
    const clampedCols = Math.max(4, Math.min(30, cols));
    const resized = resizeGrid(
      state.grid,
      clampedRows,
      clampedCols,
      state.start,
      state.goal,
    );
    set({
      grid: resized.grid,
      start: resized.start,
      goal: resized.goal,
      robotPosition: resized.start,
      costMap: null,
      searchResult: null,
      phase: "idle",
      exploredStep: 0,
      robotPathIndex: 0,
      replanCount: 0,
      replanEvents: [],
      error: null,
    });
  },

  randomizeMap: (density = 0.24) => {
    const state = get();
    const rows = state.grid.length;
    const cols = state.grid[0].length;
    set({
      grid: generateRandomObstacles(rows, cols, state.start, state.goal, density),
      robotPosition: [...state.start],
      costMap: null,
      searchResult: null,
      phase: "idle",
      exploredStep: 0,
      robotPathIndex: 0,
      replanCount: 0,
      replanEvents: [],
      error: null,
    });
  },

  clearObstacles: () => {
    const state = get();
    set({
      grid: createEmptyGrid(state.grid.length, state.grid[0].length),
      robotPosition: [...state.start],
      costMap: null,
      searchResult: null,
      phase: "idle",
      exploredStep: 0,
      robotPathIndex: 0,
      replanCount: 0,
      replanEvents: [],
      error: null,
    });
  },

  resetSimulation: () =>
    set((state) => ({
      searchResult: null,
      phase: "idle",
      exploredStep: 0,
      robotPathIndex: 0,
      robotPosition: [...state.start],
      replanCount: 0,
      replanEvents: [],
      error: null,
    })),

  setSearchResult: (result, startPlayback) =>
    set((state) => ({
      searchResult: result,
      costMap: result.cost_map ?? state.costMap,
      exploredStep: startPlayback ? 0 : result.explored.length,
      robotPathIndex: startPlayback
        ? 0
        : Math.max(0, result.path.length - 1),
      robotPosition: startPlayback
        ? [...state.start]
        : result.found && result.path.length > 0
          ? result.path[result.path.length - 1]
          : [...state.start],
      phase: startPlayback
        ? result.explored.length > 0
          ? "exploring"
          : result.found
            ? "moving"
            : "completed"
        : "completed",
      error: null,
    })),

  setPhase: (phase) => set({ phase }),
  setExploredStep: (exploredStep) => set({ exploredStep }),
  setRobotPathIndex: (robotPathIndex, robotPosition) =>
    set({ robotPathIndex, robotPosition }),

  applyReplanUpdate: ({ grid, robotPosition, searchResult, obstacle }) =>
    set((state) => {
      const nextCount = state.replanCount + 1;
      const newEvent: ReplanEvent = {
        id: nextCount,
        obstacle,
        robotAt: robotPosition,
        foundNewPath: searchResult.found,
        newCost: searchResult.cost,
        timestamp: new Date().toLocaleTimeString(),
      };
      return {
        grid: cloneGrid(grid),
        robotPosition,
        searchResult,
        costMap: searchResult.cost_map ?? state.costMap,
        exploredStep: searchResult.explored.length,
        robotPathIndex: 0,
        phase: searchResult.found && searchResult.path.length > 1 ? "moving" : "completed",
        replanCount: nextCount,
        replanEvents: [newEvent, ...state.replanEvents].slice(0, 6),
        error: null,
      };
    }),
}));
