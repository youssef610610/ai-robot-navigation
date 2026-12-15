"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  BarChart3,
  Box,
  Car,
  Eye,
  RefreshCcw,
  Sparkles,
} from "lucide-react";

const BENTO_FEATURES = [
  {
    title: "Realistic 3D Maze & Autonomous Car",
    tag: "Three.js WebGL2",
    description:
      "Explore textured 3D stone corridors with real shadows, metallic car paint, headlights, steering front wheels, spinning LiDAR, and a smart wall-aware Follow Car chase camera plus Driver POV.",
    href: "/simulator",
    cta: "Drive in 3D",
    icon: Car,
    gradient:
      "from-sky-500/15 via-cyan-500/10 to-emerald-500/15 border-sky-200/80 dark:border-sky-500/30",
    iconBg: "from-sky-500 to-emerald-500",
    span: "lg:col-span-7",
  },
  {
    title: "Live Dynamic Obstacle Replanning",
    tag: "Real-Time Rerouting",
    description:
      "Click any open floor tile right in front of the moving car to drop a solid 3D wall mid-run. The backend validates the move, detects the blockage, and immediately computes a detour.",
    href: "/simulator",
    cta: "Try Live Replan",
    icon: RefreshCcw,
    gradient:
      "from-amber-500/15 via-orange-500/10 to-rose-500/15 border-amber-200/80 dark:border-amber-500/30",
    iconBg: "from-amber-500 to-rose-500",
    span: "lg:col-span-5",
  },
  {
    title: "YOLO11 + OpenCV Vision Extractor",
    tag: "Image to Grid",
    description:
      "Upload either a real photograph or a 2D floorplan/maze image. Our smart Auto mode runs YOLO11 detection first and falls back to OpenCV wall extraction seamlessly.",
    href: "/vision",
    cta: "Upload Scene",
    icon: Eye,
    gradient:
      "from-violet-500/15 via-fuchsia-500/10 to-sky-500/15 border-violet-200/80 dark:border-violet-500/30",
    iconBg: "from-violet-500 to-fuchsia-500",
    span: "lg:col-span-5",
  },
  {
    title: "5-Algorithm Comparative Benchmark",
    tag: "Scientific Evaluation",
    description:
      "Run BFS, DFS, UCS, Greedy, and A* on the exact same map and shared Random Forest cost matrix. Inspect averaged timing, explored node counts, optimal cost winners, and side-by-side route previews.",
    href: "/compare",
    cta: "Open Analytics",
    icon: BarChart3,
    gradient:
      "from-emerald-500/15 via-teal-500/10 to-sky-500/15 border-emerald-200/80 dark:border-emerald-500/30",
    iconBg: "from-emerald-500 to-teal-500",
    span: "lg:col-span-7",
  },
];

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function HomeBentoShowcase() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
        className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"
      >
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-violet-600 uppercase dark:text-violet-400">
            <Sparkles className="h-3.5 w-3.5" />
            Platform Highlights
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Built for Live Demos, Research & Interactive Exploration
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <Box className="h-4 w-4 text-sky-500" />
          Seamless shared state across Simulator, Compare & Vision
        </span>
      </motion.div>

      <div className="grid gap-5 lg:grid-cols-12">
        {BENTO_FEATURES.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 32, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.18 }}
              transition={{ duration: 0.55, delay: idx * 0.08, ease: EASE_OUT_EXPO }}
              whileHover={{ y: -5 }}
              className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border bg-gradient-to-br p-6 shadow-xs transition-shadow hover:shadow-xl ${item.gradient} ${item.span}`}
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${item.iconBg} text-white shadow-md`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="rounded-full border border-white/60 bg-white/75 px-3 py-1 text-[11px] font-bold text-slate-700 backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200">
                    {item.tag}
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.description}
                </p>
              </div>

              <div className="mt-6">
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition-transform group-hover:translate-x-0.5 dark:bg-white dark:text-slate-950"
                >
                  {item.cta}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
