"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Compass,
  Eye,
  Grid3X3,
  ImageUp,
  ScanSearch,
  Sparkles,
  Upload,
} from "lucide-react";

import { useNavigationStore } from "@/features/simulator/store/useNavigationStore";
import { ApiClientError, navigationApi } from "@/lib/api/client";
import type {
  DetectionMethod,
  MappingMode,
  VisionExtractResponse,
} from "@/types/api";

const METHOD_OPTIONS: Array<{
  id: DetectionMethod;
  label: string;
}> = [
  { id: "auto", label: "Auto (YOLO + Map)" },
  { id: "yolo", label: "YOLO11 Only" },
  { id: "map", label: "2D Map (OpenCV)" },
];

export function VisionWorkspace() {
  const router = useRouter();
  const loadExternalGrid = useNavigationStore((state) => state.loadExternalGrid);

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [rows, setRows] = useState(10);
  const [cols, setCols] = useState(10);
  const [minConfidence, setMinConfidence] = useState(0.25);
  const [mode, setMode] = useState<MappingMode>("coverage");
  const [detectionMethod, setDetectionMethod] = useState<DetectionMethod>("auto");
  const [includeAllObjects, setIncludeAllObjects] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VisionExtractResponse | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleSelectFile = (selected: File | null) => {
    if (!selected) {
      return;
    }
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
    setResult(null);
    setError(null);
  };

  const handleExtract = async () => {
    if (!file) {
      setError("Please select or drop an image first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await navigationApi.extractGridFromImage({
        file,
        rows,
        cols,
        minConfidence,
        mode,
        includeAllObjects,
        detectionMethod,
      });
      setResult(response);
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Failed to extract obstacles from image.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const sendToRoute = (target: "/simulator" | "/compare") => {
    if (!result) {
      return;
    }
    loadExternalGrid(result.grid);
    router.push(target);
  };

  const previewRows = result ? result.rows : rows;
  const previewCols = result ? result.cols : cols;

  return (
    <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white/90 px-4 py-3 shadow-xs dark:border-slate-800 dark:bg-slate-900/80">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl dark:text-white">
              Computer Vision Map Extractor (YOLO11 + OpenCV)
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Upload a real photo or a 2D obstacle map and inspect detections alongside
              the extracted navigation maze.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-sky-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <Upload className="h-3.5 w-3.5 text-sky-500" />
              <span>{file ? "Change Image" : "Upload Image"}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/bmp"
                className="hidden"
                onChange={(event) => handleSelectFile(event.target.files?.[0] ?? null)}
              />
            </label>

            <button
              type="button"
              onClick={() => void handleExtract()}
              disabled={!file || loading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-sky-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-violet-500/20 disabled:opacity-50"
            >
              <ScanSearch className="h-3.5 w-3.5" />
              {loading ? "Extracting..." : "Extract Maze Grid"}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 pt-2.5 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            {METHOD_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDetectionMethod(opt.id)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  detectionMethod === opt.id
                    ? "border-sky-500 bg-sky-500/10 text-sky-700 dark:border-sky-400 dark:text-sky-300"
                    : "border-slate-200 bg-slate-50/80 text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400"
                }`}
              >
                {opt.label}
              </button>
            ))}

            {detectionMethod !== "map" && (
              <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50/80 p-0.5 dark:border-slate-800 dark:bg-slate-950/60">
                {(["coverage", "center"] as MappingMode[]).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setMode(option)}
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize transition-colors ${
                      mode === option
                        ? "bg-violet-600 text-white"
                        : "text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 items-center gap-2.5 text-xs sm:flex sm:flex-wrap sm:gap-3">
            <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              <span>Rows</span>
              <input
                type="range"
                min={5}
                max={25}
                value={rows}
                onChange={(event) => setRows(Number(event.target.value))}
                className="w-full min-w-[60px] sm:w-20"
              />
              <span className="w-5 shrink-0 font-mono font-bold text-slate-900 dark:text-white">
                {rows}
              </span>
            </label>

            <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              <span>Cols</span>
              <input
                type="range"
                min={5}
                max={25}
                value={cols}
                onChange={(event) => setCols(Number(event.target.value))}
                className="w-full min-w-[60px] sm:w-20"
              />
              <span className="w-5 shrink-0 font-mono font-bold text-slate-900 dark:text-white">
                {cols}
              </span>
            </label>

            {detectionMethod !== "map" && (
              <>
                <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  <span>Conf</span>
                  <input
                    type="range"
                    min={0.1}
                    max={0.95}
                    step={0.05}
                    value={minConfidence}
                    onChange={(event) => setMinConfidence(Number(event.target.value))}
                    className="w-full min-w-[60px] sm:w-20"
                  />
                  <span className="w-8 shrink-0 font-mono font-bold text-slate-900 dark:text-white">
                    {(minConfidence * 100).toFixed(0)}%
                  </span>
                </label>

                <label className="inline-flex cursor-pointer items-center justify-between gap-1.5 rounded-lg border border-slate-200 bg-slate-50/80 px-2.5 py-1 text-[11px] font-semibold dark:border-slate-800 dark:bg-slate-950/60">
                  <span>All Objects</span>
                  <input
                    type="checkbox"
                    checked={includeAllObjects}
                    onChange={(event) => setIncludeAllObjects(event.target.checked)}
                  />
                </label>
              </>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      <div className="grid items-stretch gap-5 lg:grid-cols-2">
        <div
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            handleSelectFile(event.dataTransfer.files?.[0] ?? null);
          }}
          className="flex min-w-0 flex-col justify-between rounded-3xl border border-slate-200/90 bg-white/90 p-4 shadow-xs sm:p-5 dark:border-slate-800 dark:bg-slate-900/80"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Eye className="h-4 w-4 text-violet-500" />
              Uploaded Scene & Detections
            </span>
            <div className="flex items-center gap-2">
              {file && (
                <span className="max-w-[180px] truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {file.name}
                </span>
              )}
              {result && (
                <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {result.image_width}×{result.image_height}
                </span>
              )}
            </div>
          </div>

          {previewUrl ? (
            <div className="relative flex min-h-[260px] flex-1 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 sm:min-h-[380px] dark:border-slate-800">
              <img
                src={previewUrl}
                alt="Uploaded navigation scene"
                className="block max-h-[440px] w-full object-contain"
              />
              {result && result.detections.length > 0 && (
                <svg
                  viewBox={`0 0 ${result.image_width} ${result.image_height}`}
                  preserveAspectRatio="xMidYMid meet"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  {result.detections.map((det, idx) => (
                    <g key={`${det.class_name}-${idx}`}>
                      <rect
                        x={det.x_min}
                        y={det.y_min}
                        width={det.x_max - det.x_min}
                        height={det.y_max - det.y_min}
                        fill={
                          result.method_used === "yolo"
                            ? "rgba(16, 185, 129, 0.16)"
                            : "rgba(244, 63, 94, 0.25)"
                        }
                        stroke={
                          result.method_used === "yolo" ? "#10b981" : "#f43f5e"
                        }
                        strokeWidth={Math.max(2, result.image_width * 0.004)}
                      />
                      {result.method_used === "yolo" && (
                        <text
                          x={det.x_min + 4}
                          y={Math.max(18, det.y_min - 6)}
                          fill="#10b981"
                          fontSize={Math.max(14, result.image_width * 0.022)}
                          fontWeight="bold"
                        >
                          {det.class_name} {(det.confidence * 100).toFixed(0)}%
                        </text>
                      )}
                    </g>
                  ))}
                </svg>
              )}
            </div>
          ) : (
            <label className="flex min-h-[260px] flex-1 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-10 text-center transition-colors hover:border-sky-400 sm:min-h-[380px] dark:border-slate-700 dark:bg-slate-950/50 dark:hover:border-sky-500">
              <ImageUp className="h-12 w-12 text-sky-500" />
              <p className="mt-3 text-sm font-bold text-slate-800 dark:text-slate-100">
                Drop an image here or click to browse
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Real room photo (YOLO11) or 2D maze/floorplan (OpenCV) · PNG, JPEG, WEBP, BMP
              </p>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/bmp"
                className="hidden"
                onChange={(event) => handleSelectFile(event.target.files?.[0] ?? null)}
              />
            </label>
          )}

          {result && result.detections.length > 0 && result.method_used === "yolo" && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {result.detections.slice(0, 12).map((det, idx) => (
                <span
                  key={`${det.class_name}-${idx}`}
                  className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  {det.class_name} {(det.confidence * 100).toFixed(0)}%
                </span>
              ))}
            </div>
          )}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex min-w-0 flex-col justify-between rounded-3xl border border-slate-200/90 bg-white/90 p-4 shadow-xs sm:p-5 dark:border-slate-800 dark:bg-slate-900/80"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Grid3X3 className="h-4 w-4 text-emerald-500" />
              Extracted Navigation Maze ({previewRows} × {previewCols})
            </span>

            {result ? (
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {result.detected_obstacles.length} Obstacles
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-violet-700 dark:text-violet-300">
                  <Sparkles className="h-3 w-3" />
                  {result.method_used}
                </span>
              </div>
            ) : (
              <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                Awaiting Extraction
              </span>
            )}
          </div>

          <div className="flex min-h-[260px] flex-1 items-center justify-center rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3 sm:min-h-[380px] sm:p-4 dark:border-slate-800 dark:bg-slate-950/60">
            <div
              style={{
                gridTemplateColumns: `repeat(${previewCols}, minmax(0, 1fr))`,
              }}
              className="grid w-full max-w-[460px] gap-1"
            >
              {(result
                ? result.grid
                : Array.from({ length: rows }, () =>
                    Array.from({ length: cols }, () => 0),
                  )
              ).map((rowArr, r) =>
                rowArr.map((cell, c) => {
                  const isStart = r === 0 && c === 0;
                  const isGoal = r === previewRows - 1 && c === previewCols - 1;
                  return (
                    <div
                      key={`${r}-${c}`}
                      title={`(${r}, ${c}) ${cell === 1 ? "Obstacle" : "Free"}`}
                      className={`aspect-square rounded-xs border transition-colors ${
                        cell === 1
                          ? "border-rose-600 bg-rose-500 shadow-xs dark:border-rose-400 dark:bg-rose-500/90"
                          : isStart && result
                            ? "border-sky-500 bg-sky-500/30"
                            : isGoal && result
                              ? "border-emerald-500 bg-emerald-500/30"
                              : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                      }`}
                    />
                  );
                }),
              )}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 pt-3 dark:border-slate-800">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {result
                ? result.message
                : "Upload an image on the left and click Extract Maze Grid to generate obstacles."}
            </p>

            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={() => sendToRoute("/simulator")}
                disabled={!result}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-600 to-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm disabled:opacity-40 sm:w-auto"
              >
                <Compass className="h-3.5 w-3.5" />
                Open in 3D Simulator
              </button>
              <button
                type="button"
                onClick={() => sendToRoute("/compare")}
                disabled={!result}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-emerald-400 bg-emerald-500/10 px-3.5 py-2 text-xs font-bold text-emerald-700 disabled:opacity-40 sm:w-auto dark:text-emerald-300"
              >
                <BarChart3 className="h-3.5 w-3.5" />
                Compare All 5
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
