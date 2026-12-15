
"use client";

import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Brain,
  Code2,
  Cpu,
  Crown,
  Eye,
  GitBranch,
  Grid3X3,
  Layers,
  Server,
  Sparkles,
  Users,
} from "lucide-react";

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

function GitHubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 0.297C5.37 0.297 0 5.67 0 12.297c0 5.303 3.438 9.8 8.205 11.385 0.6 0.113 0.82-0.258 0.82-0.577 0-0.285-0.01-1.04-0.015-2.04-3.338 0.724-4.042-1.61-4.042-1.61-0.546-1.385-1.335-1.755-1.335-1.755-1.087-0.744 0.084-0.729 0.084-0.729 1.205 0.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495 0.998 0.108-0.776 0.417-1.305 0.76-1.605-2.665-0.3-5.466-1.332-5.466-5.93 0-1.31 0.465-2.38 1.235-3.22-0.135-0.303-0.54-1.523 0.105-3.176 0 0 1.005-0.322 3.3 1.23 0.96-0.267 1.98-0.399 3-0.405 1.02 0.006 2.04 0.138 3 0.405 2.28-1.552 3.285-1.23 3.285-1.23 0.645 1.653 0.24 2.873 0.12 3.176 0.765 0.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92 0.42 0.36 0.81 1.096 0.81 2.22 0 1.606-0.015 2.896-0.015 3.286 0 0.315 0.21 0.69 0.825 0.57C20.565 22.092 24 17.592 24 12.297 24 5.67 18.627 0.297 12 0.297z" />
    </svg>
  );
}

function LinkedInMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-0.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h0.046c0.477-0.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C0.792 0 0 0.774 0 1.729v20.542C0 23.227 0.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 0.774 23.2 0 22.222 0h0.003z" />
    </svg>
  );
}

function SocialLinksRow({
  githubUrl,
  githubHandle,
  linkedinUrl,
  compact = false,
}: {
  githubUrl: string;
  githubHandle: string;
  linkedinUrl: string;
  compact?: boolean;
}) {
  const hasLinkedIn = linkedinUrl.trim().length > 0;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <a
        href={githubUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-1.5 rounded-xl border border-slate-900/15 bg-slate-900 font-bold text-white shadow-xs transition-all hover:bg-sky-600 dark:border-white/15 dark:bg-white/10 dark:hover:bg-sky-500 ${
          compact ? "flex-1 justify-between px-3 py-1.5 text-[11px]" : "px-3.5 py-2 text-xs"
        }`}
      >
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <GitHubMark className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate font-mono text-[11px]">{githubHandle}</span>
        </span>
        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
      </a>

      {hasLinkedIn ? (
        <a
          href={linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1.5 rounded-xl border border-[#0A66C2]/30 bg-[#0A66C2]/10 font-bold text-[#0A66C2] transition-all hover:bg-[#0A66C2] hover:text-white dark:border-[#38bdf8]/30 dark:bg-[#0A66C2]/20 dark:text-sky-300 dark:hover:bg-[#0A66C2] dark:hover:text-white ${
            compact ? "px-3 py-1.5 text-[11px]" : "px-3.5 py-2 text-xs"
          }`}
        >
          <LinkedInMark className="h-3.5 w-3.5 shrink-0" />
          <span>LinkedIn</span>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
        </a>
      ) : (
        <span
          aria-disabled="true"
          title="LinkedIn profile link coming soon"
          className={`inline-flex cursor-not-allowed items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-100/70 font-semibold text-slate-400 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-600 ${
            compact ? "px-3 py-1.5 text-[11px]" : "px-3.5 py-2 text-xs"
          }`}
        >
          <LinkedInMark className="h-3.5 w-3.5 shrink-0" />
          <span>LinkedIn</span>
        </span>
      )}
    </div>
  );
}

const LEAD_MEMBER = {
  initials: "YF",
  name: "Eng. Youssef Faried",
  title: "AI Data Science Engineer",
  badge: "AI & Search Algorithms",
  githubHandle: "@youssef610610",
  githubUrl: "https://github.com/youssef610610",
  linkedinUrl: "https://www.linkedin.com/in/youssef-faried-630505357/",
  summary:
    "Designed and implemented the complete pathfinding engine powering autonomous navigation — delivering all five classical and heuristic search algorithms with unified benchmarking and optimal weighted cost evaluation.",
  highlights: [
    {
      icon: Cpu,
      label: "5 Pathfinding Algorithms",
      detail:
        "BFS, DFS, Uniform Cost Search (UCS), Greedy Best-First Search, and Admissible A* with Manhattan heuristics.",
    },
    {
      icon: GitBranch,
      label: "Registry & Cost Engine",
      detail:
        "Unified algorithm registry, weighted cost integration with ML risk maps, and full search telemetry tracking.",
    },
  ],
  skills: [
    "BFS & DFS",
    "UCS & A*",
    "Greedy Search",
    "Manhattan Heuristic",
    "Priority Queues",
    "Registry Pattern",
  ],
};

const CO_LEAD_MEMBER = {
  initials: "AE",
  name: "Eng. Ahmed Elabd",
  title: "Full-Stack & Software Engineer",
  badge: "Backend & Frontend Development",
  githubHandle: "@Tom-Workspace",
  githubUrl: "https://github.com/Tom-Workspace",
  linkedinUrl: "https://www.linkedin.com/in/ahmed-mohamed-37739a347/",
  summary:
    "Architected and engineered the entire web platform end-to-end — connecting the core AI, ML, Environment, and Vision engines through a modular FastAPI backend and an interactive Next.js 15 + Three.js 3D Navigation Studio.",
  pillars: [
    {
      icon: Server,
      label: "Backend Engineering (FastAPI v1)",
      detail:
        "Modular REST API, Pydantic v2 schemas, live replanning, 5-algorithm benchmark engine, and Vision/ML integration.",
    },
    {
      icon: Layers,
      label: "Frontend & 3D Studio (Next.js 15)",
      detail:
        "Three.js 3D Maze with 6 cameras & 85% expand mode, ML heatmaps, Compare Analytics, and Vision Workspace.",
    },
  ],
  skills: [
    "FastAPI",
    "Next.js 15",
    "TypeScript",
    "Three.js 3D",
    "Tailwind CSS v4",
    "Zustand",
    "Recharts",
  ],
};

const AI_TEAM_MEMBERS = [
  {
    initials: "MH",
    name: "Eng. Mahmoud Hedaya",
    title: "AI & Machine Learning Engineer",
    module: "ML Cost Map",
    githubHandle: "@mahmoudHeday",
    githubUrl: "https://github.com/mahmoudHeday",
    linkedinUrl: "",
    icon: Brain,
    description:
      "Built the synthetic traversal dataset and trained the Random Forest Regressor predicting continuous cell traversal risk from obstacle proximity, density, and congestion.",
    tags: ["Random Forest", "Scikit-Learn", "Risk Model", "Cost Map"],
    avatarGradient: "from-amber-500 to-orange-600",
    borderAccent: "hover:border-amber-400/70 dark:hover:border-amber-500/60",
    pillClass:
      "bg-amber-500/12 text-amber-700 border-amber-500/25 dark:text-amber-300",
  },
  {
    initials: "RE",
    name: "Eng. Reem",
    title: "AI Engineer",
    module: "Grid Environment",
    githubHandle: "@ReemEhab98",
    githubUrl: "https://github.com/ReemEhab98",
    linkedinUrl: "",
    icon: Grid3X3,
    description:
      "Engineered the core grid environment handling strict matrix & cost-map validation, 4-directional robot movement physics, start/goal checks, and dynamic obstacle updates.",
    tags: ["Grid Validation", "Motion Physics", "Dynamic Walls", "Core Tests"],
    avatarGradient: "from-sky-500 to-cyan-600",
    borderAccent: "hover:border-sky-400/70 dark:hover:border-sky-500/60",
    pillClass:
      "bg-sky-500/12 text-sky-700 border-sky-500/25 dark:text-sky-300",
  },
  {
    initials: "ME",
    name: "Eng. Menna",
    title: "Computer Vision Engineer",
    module: "Computer Vision",
    githubHandle: "@menasami2005-glitch",
    githubUrl: "https://github.com/menasami2005-glitch",
    linkedinUrl: "",
    icon: Eye,
    description:
      "Developed the YOLO11 object detection and image-to-grid projection pipeline, extracting real-world obstacles and mapping bounding boxes into navigation grid coordinates.",
    tags: ["YOLO11", "OpenCV", "Grid Mapping", "Object Detection"],
    avatarGradient: "from-violet-500 to-fuchsia-600",
    borderAccent: "hover:border-violet-400/70 dark:hover:border-violet-500/60",
    pillClass:
      "bg-violet-500/12 text-violet-700 border-violet-500/25 dark:text-violet-300",
  },
];

export function HomeTeamSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
        className="mb-9 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"
      >
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-sky-600 uppercase dark:text-sky-400">
            <Users className="h-3.5 w-3.5" />
            Engineering Team
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            The Engineers Behind AutoNav AI
          </h2>
        </div>
        <p className="max-w-md text-sm text-slate-600 dark:text-slate-400">
          Built by a multidisciplinary team of Software and AI Engineers. Connect with
          each engineer on GitHub and LinkedIn.
        </p>
      </motion.div>

      <div className="mb-6 grid items-stretch gap-5 lg:grid-cols-12">
        {/* LEAD MEMBER */}
        <motion.div
          initial={{ opacity: 0, y: 32, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.18 }}
          transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
          whileHover={{ y: -5 }}
          className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-sky-300/80 bg-gradient-to-br from-sky-50/95 via-white to-emerald-50/85 p-5 shadow-lg shadow-sky-500/10 transition-shadow hover:border-sky-400 hover:shadow-xl hover:shadow-sky-500/20 sm:p-7 lg:col-span-6 dark:border-sky-500/40 dark:from-slate-900 dark:via-slate-900/95 dark:to-sky-950/55 dark:hover:border-sky-400/75"
        >
          <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-gradient-to-br from-sky-500/20 to-emerald-500/20 blur-3xl transition-transform duration-500 group-hover:scale-110" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-52 w-52 rounded-full bg-cyan-500/15 blur-3xl" />

          <div className="relative z-10">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="relative shrink-0">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 via-cyan-500 to-emerald-500 text-xl font-extrabold tracking-tight text-white shadow-lg shadow-sky-500/30 ring-4 ring-sky-500/20 transition-transform duration-300 group-hover:scale-105 sm:h-18 sm:w-18 sm:text-2xl">
                    {LEAD_MEMBER.initials}
                  </div>
                  <span className="absolute -right-1.5 -bottom-1.5 flex h-7 w-7 items-center justify-center rounded-xl border-2 border-white bg-amber-500 text-white shadow-sm dark:border-slate-900">
                    <Crown className="h-3.5 w-3.5" />
                  </span>
                </div>

                <div>
                  <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[10px] font-extrabold tracking-widest text-amber-700 dark:text-amber-300">
                    <Crown className="h-3 w-3" />
                    TEAM LEAD
                  </span>
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-0.5 text-[11px] font-bold text-sky-700 dark:text-sky-300">
                      <Sparkles className="h-3 w-3" />
                      {LEAD_MEMBER.badge}
                    </span>
                  </div>
                  <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[26px] dark:text-white">
                    {LEAD_MEMBER.name}
                  </h3>
                  <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                    <Code2 className="h-4 w-4" />
                    {LEAD_MEMBER.title}
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {LEAD_MEMBER.summary}
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {LEAD_MEMBER.highlights.map((item) => {
                const ItemIcon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-slate-200/80 bg-white/85 p-3.5 shadow-xs backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/65"
                  >
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-emerald-500 text-white shadow-xs">
                        <ItemIcon className="h-4 w-4" />
                      </div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">
                        {item.label}
                      </p>
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative z-10 mt-5 space-y-3 border-t border-sky-200/70 pt-4 dark:border-slate-800">
            <div className="flex flex-wrap gap-1.5">
              {LEAD_MEMBER.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-lg border border-sky-200/90 bg-white/85 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-200"
                >
                  {skill}
                </span>
              ))}
            </div>

            <SocialLinksRow
              githubUrl={LEAD_MEMBER.githubUrl}
              githubHandle={LEAD_MEMBER.githubHandle}
              linkedinUrl={LEAD_MEMBER.linkedinUrl}
            />
          </div>
        </motion.div>

        {/* AHMED - FULL-STACK & SOFTWARE ENGINEER */}
        <motion.div
          initial={{ opacity: 0, y: 32, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.18 }}
          transition={{ duration: 0.6, delay: 0.08, ease: EASE_OUT_EXPO }}
          whileHover={{ y: -5 }}
          className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-emerald-300/80 bg-gradient-to-br from-emerald-50/85 via-white to-teal-50/80 p-5 shadow-lg shadow-emerald-500/10 transition-shadow hover:border-emerald-400 hover:shadow-xl hover:shadow-emerald-500/20 sm:p-7 lg:col-span-6 dark:border-emerald-500/35 dark:from-slate-900 dark:via-slate-900/95 dark:to-emerald-950/45 dark:hover:border-emerald-400/70"
        >
          <div className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-gradient-to-br from-emerald-500/20 to-teal-500/15 blur-3xl transition-transform duration-500 group-hover:scale-110" />

          <div className="relative z-10">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-xl font-extrabold tracking-tight text-white shadow-lg shadow-emerald-500/25 ring-4 ring-emerald-500/15 transition-transform duration-300 group-hover:scale-105 sm:h-18 sm:w-18 sm:text-2xl">
                {CO_LEAD_MEMBER.initials}
              </div>

              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  <Cpu className="h-3 w-3" />
                  {CO_LEAD_MEMBER.badge}
                </span>
                <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[26px] dark:text-white">
                  {CO_LEAD_MEMBER.name}
                </h3>
                <p className="mt-0.5 text-sm font-semibold text-teal-700 dark:text-teal-400">
                  {CO_LEAD_MEMBER.title}
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {CO_LEAD_MEMBER.summary}
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {CO_LEAD_MEMBER.pillars.map((item) => {
                const ItemIcon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-slate-200/80 bg-white/85 p-3.5 shadow-xs backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/65"
                  >
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-xs">
                        <ItemIcon className="h-4 w-4" />
                      </div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">
                        {item.label}
                      </p>
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative z-10 mt-5 space-y-3 border-t border-emerald-200/70 pt-4 dark:border-slate-800">
            <div className="flex flex-wrap gap-1.5">
              {CO_LEAD_MEMBER.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-lg border border-emerald-200/80 bg-white/85 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-200"
                >
                  {skill}
                </span>
              ))}
            </div>

            <SocialLinksRow
              githubUrl={CO_LEAD_MEMBER.githubUrl}
              githubHandle={CO_LEAD_MEMBER.githubHandle}
              linkedinUrl={CO_LEAD_MEMBER.linkedinUrl}
            />
          </div>
        </motion.div>
      </div>

      {/* AI TEAM MEMBERS */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {AI_TEAM_MEMBERS.map((member, idx) => {
          const Icon = member.icon;
          return (
            <motion.div
              key={member.name}
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.18 }}
              transition={{
                duration: 0.5,
                delay: idx * 0.08,
                ease: EASE_OUT_EXPO,
              }}
              whileHover={{ y: -6 }}
              className={`group flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white/90 p-5 shadow-xs transition-all hover:shadow-xl dark:border-slate-800 dark:bg-slate-900/80 ${member.borderAccent}`}
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br text-sm font-extrabold text-white shadow-md transition-transform duration-300 group-hover:scale-105 ${member.avatarGradient}`}
                  >
                    {member.initials}
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${member.pillClass}`}
                  >
                    <Icon className="h-3 w-3" />
                    {member.module}
                  </span>
                </div>

                <h3 className="mt-4 text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {member.name}
                </h3>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {member.title}
                </p>

                <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {member.description}
                </p>
              </div>

              <div className="mt-4 space-y-3 border-t border-slate-200/70 pt-3 dark:border-slate-800">
                <div className="flex flex-wrap gap-1.5">
                  {member.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:bg-slate-800/90 dark:text-slate-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <SocialLinksRow
                  githubUrl={member.githubUrl}
                  githubHandle={member.githubHandle}
                  linkedinUrl={member.linkedinUrl}
                  compact
                />
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
