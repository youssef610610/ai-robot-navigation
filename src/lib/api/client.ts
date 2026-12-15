import type {
  AlgorithmsResponse,
  CompareRequest,
  CompareResponse,
  CostMapRequest,
  CostMapResponse,
  DetectionMethod,
  ErrorResponse,
  HealthResponse,
  MappingMode,
  ReplanRequest,
  ReplanResponse,
  SearchRequest,
  SearchResponse,
  VisionExtractResponse,
} from "@/types/api";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "http://127.0.0.1:8000/api/v1";

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
  }
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, init);
  } catch {
    throw new ApiClientError(
      "Unable to reach the FastAPI backend. Ensure python3 run_backend.py is running.",
      0,
      "NETWORK_ERROR",
    );
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    let code = "HTTP_ERROR";
    try {
      const payload = (await response.json()) as Partial<ErrorResponse>;
      if (payload.error?.message) {
        message = payload.error.message;
      }
      if (payload.error?.code) {
        code = payload.error.code;
      }
    } catch {
      message = response.statusText || message;
    }
    throw new ApiClientError(message, response.status, code);
  }

  return (await response.json()) as T;
}

export const navigationApi = {
  getHealth: () => requestJson<HealthResponse>("/health"),

  getAlgorithms: () => requestJson<AlgorithmsResponse>("/algorithms"),

  generateCostMap: (payload: CostMapRequest) =>
    requestJson<CostMapResponse>("/cost-map", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  runSearch: (payload: SearchRequest) =>
    requestJson<SearchResponse>("/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  replan: (payload: ReplanRequest) =>
    requestJson<ReplanResponse>("/replan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  compareAlgorithms: (payload: CompareRequest) =>
    requestJson<CompareResponse>("/compare", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  extractGridFromImage: (params: {
    file: File;
    rows: number;
    cols: number;
    minConfidence: number;
    mode: MappingMode;
    includeAllObjects: boolean;
    detectionMethod: DetectionMethod;
  }) => {
    const formData = new FormData();
    formData.append("file", params.file);
    formData.append("rows", String(params.rows));
    formData.append("cols", String(params.cols));
    formData.append("min_confidence", String(params.minConfidence));
    formData.append("mode", params.mode);
    formData.append("include_all_objects", String(params.includeAllObjects));
    formData.append("detection_method", params.detectionMethod);

    return requestJson<VisionExtractResponse>("/vision/extract-grid", {
      method: "POST",
      body: formData,
    });
  },
};
