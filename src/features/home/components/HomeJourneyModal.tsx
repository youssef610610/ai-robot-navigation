"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Brain,
  Code2,
  Compass,
  Cpu,
  Eye,
  Grid3X3,
  Radar,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
  X,
  Zap,
} from "lucide-react";

import { JOURNEY_GOALS } from "@/features/home/components/HomeMazeStage3D";
import { useNavigationStore } from "@/features/simulator/store/useNavigationStore";
import { DEFAULT_ALGORITHMS } from "@/lib/constants/navigation";
import type { AlgorithmName } from "@/types/api";

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

const HERO_PHRASES = [
  "Navigation Studio",
  "3D Maze Intelligence",
  "ML Risk Pathfinding",
  "Vision-Guided Rover",
];

const PIPELINE_STAGES = [
  {
    step: "01",
    title: "Computer Vision",
    subtitle: "YOLO11 + OpenCV Extraction",
    description:
      "Upload any room photo or 2D floorplan to detect obstacles and project them onto a navigation grid.",
    icon: Eye,
    accent: "from-violet-500 to-fuchsia-500",
    href: "/vision",
  },
  {
    step: "02",
    title: "Grid Environment",
    subtitle: "Validation & Dynamic Walls",
    description:
      "Enforces strict grid geometry, 4-directional movement physics, and real-time obstacle injection.",
    icon: Grid3X3,
    accent: "from-sky-500 to-cyan-500",
    href: "/simulator",
  },
  {
    step: "03",
    title: "ML Cost Map",
    subtitle: "Random Forest Risk Model",
    description:
      "Predicts continuous traversal cost from obstacle proximity, density, and congestion.",
    icon: Brain,
    accent: "from-amber-500 to-orange-500",
    href: "/simulator",
  },
  {
    step: "04",
    title: "Search & Benchmark",
    subtitle: "5 Algorithms & Analytics",
    description:
      "Runs BFS, DFS, UCS, Greedy, and A* with 3D driving, live replanning, and 6 interactive charts.",
    icon: Cpu,
    accent: "from-emerald-500 to-teal-500",
    href: "/compare",
  },
];

const MINI_ML_GRID = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 1, 1, 1, 1, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 1, 1, 1, 1, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0],
];

const MINI_ML_COSTS = [
  [2.1, 2.4, 3.2, 3.1, 3.0, 3.3, 2.5, 2.2],
  [2.5, 4.1, 0.0, 0.0, 0.0, 0.0, 4.0, 2.4],
  [3.4, 5.2, 8.9, 9.2, 9.1, 8.8, 5.1, 3.3],
  [2.6, 4.2, 0.0, 0.0, 0.0, 0.0, 4.1, 2.5],
  [2.2, 2.6, 3.4, 3.3, 3.4, 3.2, 2.7, 2.3],
];

const ML_PATH = new Set([
  "2,0",
  "1,0",
  "0,0",
  "0,1",
  "0,2",
  "0,3",
  "0,4",
  "0,5",
  "0,6",
  "0,7",
  "1,7",
  "2,7",
]);

const UNIFORM_PATH = new Set([
  "2,0",
  "2,1",
  "2,2",
  "2,3",
  "2,4",
  "2,5",
  "2,6",
  "2,7",
]);

const TEAM_CARDS = [
  {
    initials: "AE",
    name: "Eng. Ahmed Elabd",
    title: "Software & Full-Stack Engineer",
    role: "Backend & Frontend Architecture",
    github: "https://github.com/Tom-Workspace",
    handle: "@Tom-Workspace",
    linkedin: "https://www.linkedin.com/in/ahmed-mohamed-37739a347/",
    gradient: "from-sky-500 to-emerald-500",
    featured: true,
    detail:
      "FastAPI v1 REST API, Next.js 15 Studio, Three.js 3D Maze, Benchmark Analytics & Full-Stack Integration.",
  },
  {
    initials: "YF",
    name: "Eng. Youssef Faried",
    title: "AI Engineer",
    role: "Search Algorithms Engine",
    github: "https://github.com/youssef610610",
    handle: "@youssef610610",
    linkedin: "https://www.linkedin.com/in/youssef-faried-630505357/",
    gradient: "from-emerald-500 to-teal-600",
    featured: true,
    detail:
      "BFS, DFS, UCS, Greedy Best-First, Admissible A*, Manhattan Heuristics & Algorithm Registry.",
  },
  {
    initials: "MH",
    name: "Eng. Mahmoud Hedaya",
    title: "AI Engineer",
    role: "ML Cost Map",
    github: "https://github.com/mahmoudHeday",
    handle: "@mahmoudHeday",
    linkedin: "",
    gradient: "from-amber-500 to-orange-600",
    featured: false,
    detail: "Synthetic dataset & Random Forest Risk Regressor.",
  },
  {
    initials: "RE",
    name: "Eng. Reem",
    title: "AI Engineer",
    role: "Grid Environment",
    github: "https://github.com/ReemEhab98",
    handle: "@ReemEhab98",
    linkedin: "",
    gradient: "from-sky-500 to-cyan-600",
    featured: false,
    detail: "Grid validation, 4-way physics & dynamic obstacles.",
  },
  {
    initials: "ME",
    name: "Eng. Menna",
    title: "AI Engineer",
    role: "Computer Vision",
    github: "https://github.com/menasami2005-glitch",
    handle: "@menasami2005-glitch",
    linkedin: "",
    gradient: "from-violet-500 to-fuchsia-600",
    featured: false,
    detail: "YOLO11 detection & image-to-grid mapping pipeline.",
  },
];

interface HomeJourneyModalProps {
  goalId: number | null;
  onClose: () => void;
  onNext: () => void;
  onReplay: () => void;
  onEnterClassic: () => void;
}

export function HomeJourneyModal({
  goalId,
  onClose,
  onNext,
  onReplay,
  onEnterClassic,
}: HomeJourneyModalProps) {
  const router = useRouter();
  const setAlgorithm = useNavigationStore((state) => state.setAlgorithm);
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [mlMode, setMlMode] = useState<"ml" | "uniform">("ml");

  useEffect(() => {
    if (goalId !== 0) {
      return;
    }
    const timer = window.setInterval(() => {
      setPhraseIdx((prev) => (prev + 1) % HERO_PHRASES.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [goalId]);

  useEffect(() => {
    if (goalId === null) {
      return;
    }
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "Enter") {
        if (goalId < JOURNEY_GOALS.length - 1) {
          onNext();
        } else {
          onEnterClassic();
        }
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [goalId, onClose, onEnterClassic, onNext]);

  const currentGoal =
    goalId !== null ? JOURNEY_GOALS.find((g) => g.id === goalId) ?? null : null;
  const nextGoal =
    goalId !== null && goalId < JOURNEY_GOALS.length - 1
      ? JOURNEY_GOALS[goalId + 1]
      : null;

  const openAlgo = (algo: AlgorithmName) => {
    setAlgorithm(algo);
    router.push("/simulator");
  };

  return (
    <AnimatePresence>
      {currentGoal && (
        <motion.div
          key="journey-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-2.5 backdrop-blur-sm sm:p-5"
        >
          <motion.div
            key={`journey-modal-${currentGoal.id}`}
            initial={{ opacity: 0, scale: 0.9, y: 26 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: -18 }}
            transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
            onClick={(event) => event.stopPropagation()}
            className="flex max-h-[88dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 shadow-2xl shadow-black/40 backdrop-blur-xl sm:rounded-3xl dark:border-slate-700/90 dark:bg-slate-900/95"
          >
            <div className="flex items-center justify-between gap-2.5 border-b border-slate-200/80 px-4 py-3 sm:px-5 sm:py-3.5 dark:border-slate-800">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  style={{ backgroundColor: currentGoal.cssColor }}
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-extrabold text-white shadow-sm"
                >
                  {currentGoal.code}
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                    Checkpoint {currentGoal.id + 1} of {JOURNEY_GOALS.length} Reached
                  </p>
                  <h2 className="truncate text-sm font-extrabold text-slate-900 sm:text-base dark:text-white">
                    {currentGoal.label}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close checkpoint"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-100/80 text-slate-600 transition-colors hover:border-rose-400 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-y-auto p-4 sm:p-6">
              {currentGoal.id === 0 && (
                <div className="space-y-4 sm:space-y-5">
                  <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-[11px] font-bold text-sky-700 sm:text-xs dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300">
                    <Radar className="h-3.5 w-3.5 shrink-0" />
                    Search · Machine Learning · Computer Vision · 3D WebGL
                  </div>

                  <h3 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                    <span className="block">Autonomous Robot</span>
                    <span className="relative mt-1 block min-h-[1.25em] overflow-hidden">
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={HERO_PHRASES[phraseIdx]}
                          initial={{ opacity: 0, y: 18, filter: "blur(5px)" }}
                          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                          exit={{ opacity: 0, y: -18, filter: "blur(5px)" }}
                          transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
                          className="inline-block bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 bg-clip-text text-transparent"
                        >
                          {HERO_PHRASES[phraseIdx]}
                        </motion.span>
                      </AnimatePresence>
                    </span>
                  </h3>

                  <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Drive an autonomous rover through realistic 3D stone mazes, extract
                    obstacle maps from photos with YOLO11, predict traversal risk heatmaps
                    with Random Forest, and benchmark five search algorithms in real time.
                  </p>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                      { v: "5", l: "Search Algorithms" },
                      { v: "100", l: "RF Decision Trees" },
                      { v: "YOLO11", l: "Vision + OpenCV" },
                      { v: "6 Cams", l: "3D WebGL2 Maze" },
                    ].map((s) => (
                      <div
                        key={s.l}
                        className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-950/60"
                      >
                        <p className="bg-gradient-to-r from-sky-600 to-emerald-500 bg-clip-text font-mono text-xl font-extrabold text-transparent">
                          {s.v}
                        </p>
                        <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                          {s.l}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:flex-wrap sm:gap-2.5">
                    <Link
                      href="/simulator"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-600 to-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-sky-500/20 sm:w-auto"
                    >
                      <Compass className="h-4 w-4" />
                      Launch 3D Simulator
                    </Link>
                    <Link
                      href="/compare"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 sm:w-auto dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    >
                      <BarChart3 className="h-4 w-4" />
                      Compare All 5
                    </Link>
                    <Link
                      href="/vision"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 sm:w-auto dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    >
                      <Eye className="h-4 w-4" />
                      Vision Extractor
                    </Link>
                  </div>
                </div>
              )}

              {currentGoal.id === 1 && (
                <div className="space-y-4">
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Every intelligence module connects cleanly through our layered FastAPI
                    v1 backend with strict validation and live 3D replanning.
                  </p>
                  <div className="grid gap-3.5 sm:grid-cols-2">
                    {PIPELINE_STAGES.map((stage) => {
                      const Icon = stage.icon;
                      return (
                        <div
                          key={stage.step}
                          className="flex flex-col rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60"
                        >
                          <div className="mb-2.5 flex items-center justify-between">
                            <div
                              className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${stage.accent} text-white shadow-sm`}
                            >
                              <Icon className="h-4 w-4" />
                            </div>
                            <span className="font-mono text-[11px] font-bold text-slate-400">
                              STAGE {stage.step}
                            </span>
                          </div>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            {stage.title}
                          </h4>
                          <p className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">
                            {stage.subtitle}
                          </p>
                          <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                            {stage.description}
                          </p>
                          <Link
                            href={stage.href}
                            className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-sky-600 hover:text-sky-500 dark:text-sky-400"
                          >
                            Open workspace
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {currentGoal.id === 2 && (
                <div className="grid items-center gap-5 md:grid-cols-12">
                  <div className="space-y-3 md:col-span-5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-700 dark:text-amber-300">
                      <Brain className="h-3.5 w-3.5" />
                      Random Forest Cost Engine
                    </span>
                    <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                      Why ML Beats Shortest-Step Paths
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      Toggle between Random Forest Risk Costs and Uniform Costs to see why
                      A* and UCS avoid dangerous tight alleys automatically.
                    </p>
                    <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-950">
                      <button
                        type="button"
                        onClick={() => setMlMode("ml")}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold ${
                          mlMode === "ml"
                            ? "bg-emerald-600 text-white"
                            : "text-slate-600 dark:text-slate-400"
                        }`}
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        With ML
                      </button>
                      <button
                        type="button"
                        onClick={() => setMlMode("uniform")}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold ${
                          mlMode === "uniform"
                            ? "bg-rose-600 text-white"
                            : "text-slate-600 dark:text-slate-400"
                        }`}
                      >
                        <ShieldAlert className="h-3.5 w-3.5" />
                        Uniform
                      </button>
                    </div>
                    <div className="rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-950/70">
                      <span className="font-semibold text-slate-500 dark:text-slate-400">
                        Actual Risk Cost:{" "}
                      </span>
                      <span
                        className={`font-mono font-extrabold ${
                          mlMode === "ml"
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {mlMode === "ml" ? "32.1 (Optimal Safe)" : "49.6 (High Risk!)"}
                      </span>
                    </div>
                  </div>

                  <div className="md:col-span-7">
                    <div className="grid grid-cols-8 gap-0.5 rounded-2xl border border-slate-200 bg-slate-50 p-2 sm:gap-1 sm:p-3 dark:border-slate-800 dark:bg-slate-950/70">
                      {MINI_ML_GRID.map((rowArr, r) =>
                        rowArr.map((cell, c) => {
                          const isWall = cell === 1;
                          const key = `${r},${c}`;
                          const active = (mlMode === "ml" ? ML_PATH : UNIFORM_PATH).has(key);
                          const risk = MINI_ML_COSTS[r][c];
                          const t = Math.min(1, Math.max(0, (risk - 2.1) / 7.1));
                          const heatBg =
                            !isWall && mlMode === "ml"
                              ? `hsla(${Math.round(142 - t * 142)}, 82%, 48%, ${active ? 0.55 : 0.24})`
                              : undefined;
                          return (
                            <div
                              key={key}
                              style={{ backgroundColor: heatBg }}
                              className={`flex aspect-square items-center justify-center rounded-md border font-mono text-[8px] font-bold sm:rounded-lg sm:text-[10px] ${
                                isWall
                                  ? "border-slate-700 bg-slate-800"
                                  : active
                                    ? mlMode === "ml"
                                      ? "border-emerald-500 ring-2 ring-emerald-400/70 dark:text-white"
                                      : "border-rose-500 bg-rose-500/30 ring-2 ring-rose-400/70 dark:text-white"
                                    : "border-slate-200 bg-white text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                              }`}
                            >
                              {!isWall && (mlMode === "ml" ? risk.toFixed(1) : "1.0")}
                            </div>
                          );
                        }),
                      )}
                    </div>
                  </div>
                </div>
              )}

              {currentGoal.id === 3 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      Click any algorithm to launch it directly inside the 3D Simulator, or
                      open the multi-chart Benchmark Studio.
                    </p>
                    <Link
                      href="/compare"
                      className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400"
                    >
                      Open 6-Chart Compare Studio
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    {DEFAULT_ALGORITHMS.map((algo) => (
                      <button
                        key={algo.id}
                        type="button"
                        onClick={() => openAlgo(algo.id)}
                        className="flex cursor-pointer flex-col rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 text-left transition-all hover:-translate-y-0.5 hover:border-sky-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-950/60"
                      >
                        <span className="w-fit rounded-md bg-sky-500/15 px-2 py-0.5 font-mono text-xs font-extrabold uppercase text-sky-700 dark:text-sky-300">
                          {algo.id}
                        </span>
                        <p className="mt-2 text-xs font-bold text-slate-900 dark:text-white">
                          {algo.name}
                        </p>
                        <p className="mt-1 flex-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                          {algo.description}
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-1">
                          {algo.optimal && (
                            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
                              Optimal
                            </span>
                          )}
                          {algo.weighted && (
                            <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold text-amber-700 dark:text-amber-300">
                              Weighted
                            </span>
                          )}
                          {algo.heuristic && (
                            <span className="rounded bg-violet-500/15 px-1.5 py-0.5 text-[9px] font-bold text-violet-700 dark:text-violet-300">
                              Heuristic
                            </span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-2.5 text-xs font-semibold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                    <Zap className="h-4 w-4 shrink-0 text-amber-500" />
                    Includes Live Dynamic Wall Replanning — click any floor tile mid-run in
                    3D to force an instant detour!
                  </div>
                </div>
              )}

              {currentGoal.id === 4 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-sky-600 uppercase dark:text-sky-400">
                      <Users className="h-3.5 w-3.5" />
                      The Engineers Behind AutoNav AI
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      GitHub & LinkedIn Profiles
                    </span>
                  </div>

                  <div className="grid gap-3 md:grid-cols-12">
                    {TEAM_CARDS.filter((m) => m.featured).map((member, idx) => (
                      <div
                        key={member.name}
                        className={`flex flex-col justify-between rounded-2xl border p-4 ${
                          idx === 0
                            ? "border-sky-300/80 bg-gradient-to-br from-sky-50 via-white to-emerald-50/70 md:col-span-6 dark:border-sky-500/40 dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/60"
                            : "border-emerald-300/80 bg-gradient-to-br from-emerald-50/80 via-white to-teal-50/70 md:col-span-6 dark:border-emerald-500/35 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/55"
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-sm font-extrabold text-white shadow-sm ${member.gradient}`}
                            >
                              {member.initials}
                            </div>
                            <div className="min-w-0">
                              <h4 className="truncate text-sm font-extrabold text-slate-900 dark:text-white">
                                {member.name}
                              </h4>
                              <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 dark:text-sky-400">
                                <Code2 className="h-3 w-3" />
                                {member.title}
                              </p>
                            </div>
                          </div>
                          <p className="mt-2 text-[11px] font-bold text-slate-700 dark:text-slate-200">
                            {member.role}
                          </p>
                          <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                            {member.detail}
                          </p>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          <a
                            href={member.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 font-mono text-[10px] font-bold text-white hover:bg-sky-600 dark:bg-white/10"
                          >
                            {member.handle}
                            <ArrowUpRight className="h-3 w-3" />
                          </a>
                          {member.linkedin && (
                            <a
                              href={member.linkedin}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg border border-[#0A66C2]/30 bg-[#0A66C2]/10 px-2.5 py-1 text-[10px] font-bold text-[#0A66C2] hover:bg-[#0A66C2] hover:text-white dark:text-sky-300"
                            >
                              LinkedIn
                              <ArrowUpRight className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    {TEAM_CARDS.filter((m) => !m.featured).map((member) => (
                      <div
                        key={member.name}
                        className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-950/60"
                      >
                        <div>
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-xs font-extrabold text-white ${member.gradient}`}
                            >
                              {member.initials}
                            </div>
                            <div className="min-w-0">
                              <h4 className="truncate text-xs font-extrabold text-slate-900 dark:text-white">
                                {member.name}
                              </h4>
                              <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                                {member.role}
                              </p>
                            </div>
                          </div>
                          <p className="mt-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                            {member.detail}
                          </p>
                        </div>
                        <a
                          href={member.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2.5 inline-flex w-fit items-center gap-1 rounded-lg bg-slate-900 px-2 py-1 font-mono text-[10px] font-bold text-white hover:bg-sky-600 dark:bg-white/10"
                        >
                          {member.handle}
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2.5 border-t border-slate-200/80 bg-slate-50/90 px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:px-5 sm:py-3.5 dark:border-slate-800 dark:bg-slate-950/70">
              <div className="flex items-center justify-center gap-1.5 sm:justify-start">
                {JOURNEY_GOALS.map((g) => (
                  <span
                    key={g.id}
                    style={{
                      backgroundColor:
                        g.id === currentGoal.id ? g.cssColor : undefined,
                    }}
                    className={`h-2 rounded-full transition-all ${
                      g.id === currentGoal.id
                        ? "w-6"
                        : g.id < currentGoal.id
                          ? "w-2 bg-emerald-500"
                          : "w-2 bg-slate-300 dark:bg-slate-700"
                    }`}
                  />
                ))}
                <span className="ml-2 truncate text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {nextGoal ? `Up Next: ${nextGoal.label}` : "Journey Complete!"}
                </span>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                {nextGoal ? (
                  <button
                    type="button"
                    onClick={onNext}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-600 via-cyan-600 to-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-sky-500/25 transition-transform hover:scale-[1.03] active:scale-[0.98] sm:w-auto"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Next Goal ({nextGoal.code}: {nextGoal.shortLabel})
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={onReplay}
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-sky-400 sm:w-auto dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Replay Tour
                    </button>
                    <button
                      type="button"
                      onClick={onEnterClassic}
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-600 via-cyan-600 to-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-sky-500/25 transition-transform hover:scale-[1.03] active:scale-[0.98] sm:w-auto"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Next · Classic Home
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
