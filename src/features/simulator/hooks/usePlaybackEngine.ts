"use client";

import { useCallback, useEffect } from "react";

import { useNavigationStore } from "@/features/simulator/store/useNavigationStore";
import { ApiClientError, navigationApi } from "@/lib/api/client";
import { samePos } from "@/lib/utils/grid";
import type { Position } from "@/types/api";

export function usePlaybackEngine() {
  const phase = useNavigationStore((state) => state.phase);
  const speedMs = useNavigationStore((state) => state.speedMs);
  const searchResult = useNavigationStore((state) => state.searchResult);
  const exploredStep = useNavigationStore((state) => state.exploredStep);
  const robotPathIndex = useNavigationStore((state) => state.robotPathIndex);

  useEffect(() => {
    if (!searchResult || (phase !== "exploring" && phase !== "moving")) {
      return;
    }

    const delay = phase === "exploring" ? Math.max(12, Math.round(speedMs * 0.65)) : Math.max(45, speedMs * 2.2);

    const timer = window.setTimeout(() => {
      const store = useNavigationStore.getState();
      const result = store.searchResult;
      if (!result) {
        return;
      }

      if (store.phase === "exploring") {
        const nextStep = store.exploredStep + 1;
        if (nextStep < result.explored.length) {
          store.setExploredStep(nextStep);
        } else {
          store.setExploredStep(result.explored.length);
          if (result.found && result.path.length > 0) {
            store.setRobotPathIndex(0, result.path[0]);
            store.setPhase(result.path.length > 1 ? "moving" : "completed");
          } else {
            store.setPhase("completed");
          }
        }
        return;
      }

      if (store.phase === "moving") {
        const nextIdx = store.robotPathIndex + 1;
        if (nextIdx < result.path.length) {
          store.setRobotPathIndex(nextIdx, result.path[nextIdx]);
          if (nextIdx === result.path.length - 1) {
            store.setPhase("completed");
          }
        } else {
          store.setPhase("completed");
        }
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [phase, speedMs, searchResult, exploredStep, robotPathIndex]);

  const runSearch = useCallback(async (instant = false) => {
    const store = useNavigationStore.getState();
    store.setLoading(true);
    store.setError(null);
    try {
      const response = await navigationApi.runSearch({
        grid: store.grid,
        start: store.start,
        goal: store.goal,
        algorithm: store.algorithm,
        use_ml_cost_map: store.useMlCostMap,
      });
      store.setSearchResult(response, !instant);
    } catch (err) {
      const message =
        err instanceof ApiClientError ? err.message : "Failed to run search.";
      store.setError(message);
    } finally {
      store.setLoading(false);
    }
  }, []);

  const previewCostMap = useCallback(async () => {
    const store = useNavigationStore.getState();
    store.setLoading(true);
    store.setError(null);
    try {
      const response = await navigationApi.generateCostMap({
        grid: store.grid,
      });
      store.setCostMap(response.cost_map);
      store.setUseMlCostMap(true);
      store.setShowHeatmap(true);
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Failed to generate ML cost map.";
      store.setError(message);
    } finally {
      store.setLoading(false);
    }
  }, []);

  const handleDynamicObstacle = useCallback(async (row: number, col: number) => {
    const store = useNavigationStore.getState();
    const obstacle: Position = [row, col];
    if (
      samePos(obstacle, store.robotPosition) ||
      samePos(obstacle, store.goal) ||
      store.grid[row][col] === 1
    ) {
      return;
    }

    const nextPlannedPos =
      store.searchResult &&
      store.robotPathIndex + 1 < store.searchResult.path.length
        ? store.searchResult.path[store.robotPathIndex + 1]
        : null;

    store.setPhase("paused");
    store.setLoading(true);
    store.setError(null);

    try {
      const response = await navigationApi.replan({
        grid: store.grid,
        current_position: store.robotPosition,
        next_position: nextPlannedPos,
        goal: store.goal,
        algorithm: store.algorithm,
        use_ml_cost_map: store.useMlCostMap,
        add_obstacles: [obstacle],
      });
      store.applyReplanUpdate({
        grid: response.grid,
        robotPosition: response.current_position,
        searchResult: response.search_result,
        obstacle,
      });
    } catch (err) {
      const message =
        err instanceof ApiClientError ? err.message : "Live replanning failed.";
      store.setError(message);
    } finally {
      store.setLoading(false);
    }
  }, []);

  const togglePlayPause = useCallback(() => {
    const store = useNavigationStore.getState();
    if (!store.searchResult) {
      void runSearch(false);
      return;
    }
    if (store.phase === "exploring" || store.phase === "moving") {
      store.setPhase("paused");
      return;
    }
    if (store.phase === "paused") {
      if (store.exploredStep < store.searchResult.explored.length) {
        store.setPhase("exploring");
      } else if (
        store.searchResult.found &&
        store.robotPathIndex < store.searchResult.path.length - 1
      ) {
        store.setPhase("moving");
      } else {
        store.setPhase("completed");
      }
      return;
    }
    void runSearch(false);
  }, [runSearch]);

  const stepForward = useCallback(() => {
    const store = useNavigationStore.getState();
    const result = store.searchResult;
    if (!result) {
      return;
    }
    store.setPhase("paused");
    if (store.exploredStep < result.explored.length) {
      store.setExploredStep(store.exploredStep + 1);
      return;
    }
    if (result.found && store.robotPathIndex < result.path.length - 1) {
      const nextIdx = store.robotPathIndex + 1;
      store.setRobotPathIndex(nextIdx, result.path[nextIdx]);
      if (nextIdx === result.path.length - 1) {
        store.setPhase("completed");
      }
    }
  }, []);

  return {
    runSearch,
    previewCostMap,
    handleDynamicObstacle,
    togglePlayPause,
    stepForward,
  };
}
