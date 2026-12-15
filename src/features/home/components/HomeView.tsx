"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Brain,
  Compass,
  Cpu,
  Eye,
  Grid3X3,
  Layers,
  Radar,
  ShieldCheck,
  Zap,
} from "lucide-react";

import { HomeBentoShowcase } from "@/features/home/components/HomeBentoShowcase";
import { HomeHeroPreview } from "@/features/home/components/HomeHeroPreview";
import { HomeMlShowcase } from "@/features/home/components/HomeMlShowcase";
import { HomeTeamSection } from "@/features/home/components/HomeTeamSection";
import { useNavigationStore } from "@/features/simulator/store/useNavigationStore";
import { DEFAULT_ALGORITHMS } from "@/lib/constants/navigation";
import type { AlgorithmName } from "@/types/api";

const TELEMETRY_STATS = [
  { value: "5", label: "Search Algorithms", sub: "BFS · DFS · UCS · Greedy · A*" },
  { value: "100", label: "Random Forest Trees", sub: "Continuous cell risk model" },
  { value: "YOLO11", label: "Vision Detection", sub: "Plus OpenCV 2D map fallback" },
  { value: "60 FPS", label: "3D WebGL2 Maze", sub: "Chase Cam & Driver POV" },
  { value: "Live", label: "Dynamic Replanning", sub: "Instant mid-run detouring" },
];

const PIPELINE_STAGES = [
  {
    step: "01",
    title: "Computer Vision",
    subtitle: "YOLO11 + OpenCV Extraction",
    description:
      "Upload any room photo or 2D floorplan to detect obstacles and project them cleanly onto a navigation grid.",
    icon: Eye,
    accent: "from-violet-500 to-fuchsia-500",
    href: "/vision",
  },
  {
    step: "02",
    title: "Grid Environment",
    subtitle: "Validation & Dynamic Walls",
    description:
      "Enforces grid geometry, 4-directional movement physics, start/goal safety, and live obstacle injection.",
    icon: Grid3X3,
    accent: "from-sky-500 to-cyan-500",
    href: "/simulator",
  },
  {
    step: "03",
    title: "ML Cost Map",
    subtitle: "Random Forest Traversal Risk",
    description:
      "Predicts continuous traversal risk from obstacle distance, density, and congestion to avoid dangerous corridors.",
    icon: Brain,
    accent: "from-amber-500 to-orange-500",
    href: "/simulator",
  },
  {
    step: "04",
    title: "Search & Benchmark",
    subtitle: "Optimal Planning & Analytics",
    description:
      "Executes all 5 search strategies with step-by-step exploration playback, 3D driving, and comparative charts.",
    icon: Cpu,
    accent: "from-emerald-500 to-teal-500",
    href: "/compare",
  },
];

const ALGORITHM_STRUCTURES: Record<AlgorithmName, string> = {
  bfs: "FIFO Queue (deque)",
  dfs: "LIFO Stack (list)",
  ucs: "Min-Heap Priority Queue",
  greedy: "Heuristic Min-Heap",
  astar: "f(n) = g(n) + h(n) Heap",
};

const TECH_STACK = [
  "FastAPI v1",
  "Next.js 15 App Router",
  "Three.js WebGL2 PBR",
  "Framer Motion",
  "Scikit-Learn Random Forest",
  "Ultralytics YOLO11",
  "OpenCV",
  "Zustand",
  "Recharts",
  "Tailwind CSS v4",
];

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

const HERO_ROTATING_PHRASES = [
  "Navigation Studio",
  "3D Maze Intelligence",
  "ML Risk Pathfinding",
  "Vision-Guided Rover",
];

export function HomeView() {
  const router = useRouter();
  const setAlgorithm = useNavigationStore((state) => state.setAlgorithm);
  const heroRef = useRef<HTMLElement | null>(null);
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % HERO_ROTATING_PHRASES.length);
    }, 2800);
    return () => window.clearInterval(interval);
  }, []);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroGlowY = useTransform(heroScroll, [0, 1], [0, 90]);
  const heroGlowOpacity = useTransform(heroScroll, [0, 1], [1, 0.2]);
  const heroPreviewY = useTransform(heroScroll, [0, 1], [0, -28]);

  const openAlgorithmInSimulator = (algorithm: AlgorithmName) => {
    setAlgorithm(algorithm);
    router.push("/simulator");
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative overflow-x-clip">
        <motion.div
          style={{ scaleX }}
          className="pointer-events-none fixed inset-x-0 top-16 z-30 h-[3px] origin-left bg-gradient-to-r from-sky-500 via-cyan-400 to-emerald-500 shadow-xs shadow-sky-500/40"
        />

        <section
          ref={heroRef}
          className="grid-bg-pattern relative border-b border-slate-200/80 dark:border-slate-800/80"
        >
          <motion.div
            style={{ y: heroGlowY, opacity: heroGlowOpacity }}
            className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-80 max-w-4xl rounded-full bg-gradient-to-r from-sky-500/20 via-emerald-500/15 to-violet-500/20 blur-3xl"
          />
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
              className="lg:col-span-7"
            >
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50/90 px-3.5 py-1 text-xs font-semibold text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300">
              <Radar className="h-3.5 w-3.5" />
              Search · Machine Learning · Computer Vision · 3D WebGL
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
              <span className="block">Autonomous Robot</span>
              <span className="relative mt-1 block min-h-[1.25em] overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={HERO_ROTATING_PHRASES[phraseIndex]}
                    initial={{ opacity: 0, y: 26, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -26, filter: "blur(6px)" }}
                    transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                    className="inline-block bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 bg-clip-text pb-1 text-transparent"
                  >
                    {HERO_ROTATING_PHRASES[phraseIndex]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              Drive a realistic 3D autonomous vehicle through dynamic stone mazes,
              extract obstacle grids from images with YOLO11, predict traversal risk
              heatmaps with Random Forest, and benchmark five search algorithms in real
              time.
            </p>

            <div className="mt-7 flex flex-col gap-2.5 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <Link
                href="/simulator"
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-600 to-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition-all hover:scale-[1.02] hover:shadow-xl hover:shadow-sky-500/30 sm:w-auto"
              >
                <Compass className="h-4 w-4" />
                Launch 3D Simulator
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/compare"
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 shadow-xs transition-all hover:border-sky-400 hover:text-sky-700 sm:w-auto dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-sky-500 dark:hover:text-sky-300"
              >
                <BarChart3 className="h-4 w-4" />
                Compare All 5
              </Link>
              <Link
                href="/vision"
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white/70 px-5 py-3 text-sm font-semibold text-slate-800 transition-all hover:border-violet-400 hover:text-violet-700 sm:w-auto dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:hover:border-violet-500 dark:hover:text-violet-300"
              >
                <Eye className="h-4 w-4" />
                Vision Extractor
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                Admissible A* & Optimal UCS
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Zap className="h-4 w-4 text-amber-500" />
                Live Dynamic 3D Wall Replanning
              </span>
            </div>
          </motion.div>

          <motion.div
            style={{ y: heroPreviewY }}
            initial={{ opacity: 0, y: 26, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.12, ease: EASE_OUT_EXPO }}
            className="lg:col-span-5"
          >
            <HomeHeroPreview />
          </motion.div>
        </div>
      </section>

      <section className="border-b border-slate-200/80 bg-white/80 dark:border-slate-800/80 dark:bg-slate-900/60">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 py-6 sm:grid-cols-3 sm:gap-4 sm:px-6 sm:py-7 lg:grid-cols-5 lg:px-8">
          {TELEMETRY_STATS.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 22, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: idx * 0.06, ease: EASE_OUT_EXPO }}
              whileHover={{ y: -3 }}
              className={`rounded-2xl border border-slate-200/70 bg-slate-50/70 px-3.5 py-3 transition-shadow hover:shadow-md sm:px-4 sm:py-3.5 dark:border-slate-800 dark:bg-slate-950/60 ${
                idx === TELEMETRY_STATS.length - 1 ? "col-span-2 sm:col-span-1" : ""
              }`}
            >
              <p className="bg-gradient-to-r from-sky-600 to-emerald-500 bg-clip-text font-mono text-2xl font-extrabold text-transparent">
                {stat.value}
              </p>
              <p className="mt-0.5 text-xs font-bold text-slate-900 dark:text-white">
                {stat.label}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                {stat.sub}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16 pb-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
          className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"
        >
          <div>
            <p className="text-xs font-bold tracking-wider text-sky-600 uppercase dark:text-sky-400">
              End-to-End Architecture
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Four-Stage Intelligent Navigation Pipeline
            </h2>
          </div>
          <p className="max-w-md text-sm text-slate-600 dark:text-slate-400">
            Every layer connects through our modular FastAPI v1 engine with strict
            validation, real-time ML inference, and interactive 3D rendering.
          </p>
        </motion.div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {PIPELINE_STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            return (
              <motion.div
                key={stage.step}
                initial={{ opacity: 0, y: 32, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.08, ease: EASE_OUT_EXPO }}
                whileHover={{ y: -5 }}
                className="group relative flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-shadow hover:shadow-lg dark:border-slate-800 dark:bg-slate-900/80"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${stage.accent} text-white shadow-md`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-xs font-bold text-slate-400 dark:text-slate-500">
                    STAGE {stage.step}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {stage.title}
                </h3>
                <p className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                  {stage.subtitle}
                </p>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {stage.description}
                </p>
                <Link
                  href={stage.href}
                  className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-slate-700 transition-colors group-hover:text-sky-600 dark:text-slate-300 dark:group-hover:text-sky-400"
                >
                  Open workspace
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      <HomeMlShowcase />

      <HomeBentoShowcase />

      <section className="border-y border-slate-200/80 bg-slate-100/70 py-16 dark:border-slate-800/80 dark:bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
            className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"
          >
            <div>
              <p className="text-xs font-bold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
                Search Engine Registry
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Explore All 5 Navigation Algorithms
              </h2>
            </div>
            <Link
              href="/compare"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-600 hover:text-sky-500 dark:text-sky-400"
            >
              Benchmark side-by-side
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {DEFAULT_ALGORITHMS.map((algo, idx) => (
              <motion.button
                key={algo.id}
                type="button"
                onClick={() => openAlgorithmInSimulator(algo.id)}
                initial={{ opacity: 0, y: 28, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{ duration: 0.45, delay: idx * 0.07, ease: EASE_OUT_EXPO }}
                whileHover={{ y: -5 }}
                className="flex cursor-pointer flex-col rounded-2xl border border-slate-200/90 bg-white p-4 text-left shadow-xs transition-all hover:border-sky-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-500/60"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-sky-500/10 px-2 py-0.5 font-mono text-xs font-bold uppercase text-sky-700 dark:text-sky-300">
                    {algo.id}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                </div>
                <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                  {algo.name}
                </h3>
                <p className="mt-1 font-mono text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                  {ALGORITHM_STRUCTURES[algo.id]}
                </p>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {algo.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {algo.weighted && (
                    <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                      Weighted
                    </span>
                  )}
                  {algo.optimal && (
                    <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                      Optimal
                    </span>
                  )}
                  {algo.heuristic && (
                    <span className="rounded-md bg-violet-500/15 px-2 py-0.5 text-[10px] font-semibold text-violet-700 dark:text-violet-300">
                      Heuristic
                    </span>
                  )}
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      <HomeTeamSection />

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 36, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
          className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-gradient-to-br from-slate-900 via-sky-950 to-slate-900 p-6 text-white shadow-2xl sm:p-10 lg:p-12"
        >
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-sky-500/20 blur-3xl" />

          <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-300">
                <Layers className="h-3.5 w-3.5" />
                Full-Stack AI Robotics Platform
              </div>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Ready to Put Your Autonomous Vehicle Through the 3D Maze?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                Switch to Follow Car or Driver POV, enable Random Forest risk heatmaps,
                and drop dynamic obstacles directly into the corridor to test real-time
                replanning.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {TECH_STACK.map((tech, idx) => (
                  <motion.span
                    key={tech}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.35,
                      delay: 0.1 + idx * 0.03,
                      ease: EASE_OUT_EXPO,
                    }}
                    className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-200"
                  >
                    {tech}
                  </motion.span>
                ))}
              </div>
            </div>

            <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
              <Link
                href="/simulator"
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-emerald-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-sky-500/30 transition-transform hover:scale-[1.03] sm:w-auto"
              >
                Launch 3D Studio
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/vision"
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-5 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/20 sm:w-auto"
              >
                Try Vision Extractor
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      <motion.footer
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.5 }}
        className="border-t border-slate-200/80 bg-white/80 py-7 dark:border-slate-800/80 dark:bg-slate-950/90"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-4 px-4 text-center text-xs text-slate-500 sm:px-6 md:grid-cols-3 md:text-left lg:px-8 dark:text-slate-400">
          <div className="flex items-center justify-center gap-2 font-semibold text-slate-800 md:justify-start dark:text-slate-200">
            <Bot className="h-4 w-4 shrink-0 text-sky-500" />
            <span>AutoNav AI — Autonomous Robot Navigation</span>
          </div>

          <div className="flex justify-center">
            <a
              href="https://github.com/Tom-Workspace"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 transition-colors hover:text-sky-600 dark:text-slate-500 dark:hover:text-sky-400"
            >
              <span>Engineered by</span>
              <span className="font-semibold text-slate-600 dark:text-slate-300">
                Eng. Ahmed Elabd
              </span>
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 font-medium md:justify-end">
            <Link href="/simulator" className="hover:text-sky-600 dark:hover:text-sky-400">
              3D Simulator
            </Link>
            <Link href="/compare" className="hover:text-sky-600 dark:hover:text-sky-400">
              Benchmark
            </Link>
            <Link href="/vision" className="hover:text-sky-600 dark:hover:text-sky-400">
              Computer Vision
            </Link>
          </div>
        </div>
      </motion.footer>
      </div>
    </MotionConfig>
  );
}
