export type AlgorithmName = "bfs" | "dfs" | "ucs" | "greedy" | "astar";

export type MappingMode = "center" | "coverage";

export type DetectionMethod = "auto" | "yolo" | "map";

export type Position = [number, number];

export type Grid = number[][];

export type CostMap = number[][];

export interface ErrorDetail {
  code: string;
  message: string;
  details: Array<Record<string, unknown>> | null;
}

export interface ErrorResponse {
  error: ErrorDetail;
}

export interface HealthResponse {
  status: string;
  service: string;
  version: string;
  ml_model_loaded: boolean;
}

export interface AlgorithmInfo {
  id: AlgorithmName;
  name: string;
  description: string;
  weighted: boolean;
  optimal: boolean;
  heuristic: boolean;
}

export interface AlgorithmsResponse {
  algorithms: AlgorithmInfo[];
}

export interface CostMapRequest {
  grid: Grid;
}

export interface CostMapResponse {
  cost_map: CostMap;
  rows: number;
  cols: number;
  min_cost: number;
  max_cost: number;
  avg_cost: number;
}

export interface SearchRequest {
  grid: Grid;
  start: Position;
  goal: Position;
  algorithm: AlgorithmName;
  use_ml_cost_map: boolean;
  cost_map?: CostMap | null;
}

export interface SearchResponse {
  algorithm: AlgorithmName;
  found: boolean;
  path: Position[];
  path_length: number;
  cost: number;
  explored: Position[];
  nodes_explored: number;
  time_ms: number;
  cost_map: CostMap | null;
}

export interface ReplanRequest {
  grid: Grid;
  current_position: Position;
  next_position?: Position | null;
  goal: Position;
  algorithm: AlgorithmName;
  use_ml_cost_map: boolean;
  cost_map?: CostMap | null;
  add_obstacles?: Position[];
  remove_obstacles?: Position[];
}

export interface ReplanResponse {
  grid: Grid;
  current_position: Position;
  moved: boolean;
  replanned: boolean;
  search_result: SearchResponse;
}

export interface CompareRequest {
  grid: Grid;
  start: Position;
  goal: Position;
  use_ml_cost_map: boolean;
  cost_map?: CostMap | null;
  repetitions: number;
}

export interface AlgorithmComparisonItem {
  algorithm: AlgorithmName;
  name: string;
  found: boolean;
  path: Position[];
  path_length: number;
  cost: number;
  nodes_explored: number;
  avg_time_ms: number;
}

export interface BenchmarkSummary {
  fastest_algorithm: AlgorithmName | null;
  lowest_cost_algorithm: AlgorithmName | null;
  fewest_nodes_algorithm: AlgorithmName | null;
}

export interface CompareResponse {
  results: AlgorithmComparisonItem[];
  summary: BenchmarkSummary;
  cost_map: CostMap | null;
}

export interface VisionDetection {
  class_name: string;
  confidence: number;
  x_min: number;
  y_min: number;
  x_max: number;
  y_max: number;
}

export interface VisionExtractResponse {
  implemented: boolean;
  message: string;
  filename: string | null;
  method_used: string;
  include_all_objects: boolean;
  image_width: number;
  image_height: number;
  rows: number;
  cols: number;
  mode: MappingMode;
  min_confidence: number;
  grid: Grid;
  detected_obstacles: Position[];
  detections: VisionDetection[];
  total_detections: number;
}
