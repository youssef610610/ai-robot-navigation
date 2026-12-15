"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  Check,
  Compass,
  LayoutList,
  Play,
  RotateCcw,
  Sparkles,
} from "lucide-react";

import { HomeJourneyModal } from "@/features/home/components/HomeJourneyModal";
import {
  HOME_START_POS,
  HomeMazeStage3D,
  JOURNEY_GOALS,
  findMazePath,
} from "@/features/home/components/HomeMazeStage3D";
import { HomeView } from "@/features/home/components/HomeView";

const STEP_DURATION_MS = 165;
const HOME_MODE_STORAGE_KEY = "autonav-home-mode";

export function HomeInteractiveMaze() {
  const [viewMode, setViewMode] = useState<"loading" | "maze" | "classic">("loading");
  const [hasStarted, setHasStarted] = useState(false);
  const [robotPos, setRobotPos] = useState<[number, number]>(HOME_START_POS);
  const [activePath, setActivePath] = useState<Array<[number, number]>>([]);
  const [targetGoalId, setTargetGoalId] = useState<number | null>(0);
  const [visitedGoalIds, setVisitedGoalIds] = useState<number[]>([]);
  const [openModalGoalId, setOpenModalGoalId] = useState<number | null>(null);
  const [lastArrivedGoalId, setLastArrivedGoalId] = useState<number | null>(null);
  const [isCameraLocking, setIsCameraLocking] = useState(false);
  const [isDriving, setIsDriving] = useState(false);
  const [desiredHeadingYaw, setDesiredHeadingYaw] = useState<number | null>(null);
  const [driveProgress, setDriveProgress] = useState({ step: 0, total: 0 });

  const robotPosRef = useRef<[number, number]>(HOME_START_POS);
  const pendingDriveRef = useRef<{
    goalId: number;
    path: Array<[number, number]>;
  } | null>(null);
  const timerRef = useRef<number | null>(null);
  const arrivalTimeoutRef = useRef<number | null>(null);
  const lockFallbackRef = useRef<number | null>(null);

  robotPosRef.current = robotPos;

  const clearTimers = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (arrivalTimeoutRef.current !== null) {
      window.clearTimeout(arrivalTimeoutRef.current);
      arrivalTimeoutRef.current = null;
    }
    if (lockFallbackRef.current !== null) {
      window.clearTimeout(lockFallbackRef.current);
      lockFallbackRef.current = null;
    }
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(HOME_MODE_STORAGE_KEY);
      setViewMode(saved === "classic" ? "classic" : "maze");
    } catch {
      setViewMode("maze");
    }
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const switchToClassic = useCallback(() => {
    clearTimers();
    pendingDriveRef.current = null;
    setOpenModalGoalId(null);
    setIsCameraLocking(false);
    setIsDriving(false);
    try {
      window.localStorage.setItem(HOME_MODE_STORAGE_KEY, "classic");
    } catch {}
    setViewMode("classic");
  }, [clearTimers]);

  const switchToMaze = useCallback(() => {
    try {
      window.localStorage.setItem(HOME_MODE_STORAGE_KEY, "maze");
    } catch {}
    setViewMode("maze");
  }, []);

  const beginRoverMovement = useCallback(() => {
    const pending = pendingDriveRef.current;
    if (!pending) {
      return;
    }
    pendingDriveRef.current = null;
    if (lockFallbackRef.current !== null) {
      window.clearTimeout(lockFallbackRef.current);
      lockFallbackRef.current = null;
    }

    const { goalId, path } = pending;
    setIsCameraLocking(false);
    setIsDriving(true);
    setDriveProgress({ step: 0, total: path.length - 1 });
    let index = 0;

    timerRef.current = window.setInterval(() => {
      index += 1;
      const nextCell = path[index];
      if (nextCell) {
        setRobotPos(nextCell);
        robotPosRef.current = nextCell;
        setDriveProgress({ step: index, total: path.length - 1 });
      }
      if (index >= path.length - 1) {
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setIsDriving(false);
        setLastArrivedGoalId(goalId);
        setVisitedGoalIds((prev) =>
          prev.includes(goalId) ? prev : [...prev, goalId],
        );
        arrivalTimeoutRef.current = window.setTimeout(() => {
          setOpenModalGoalId(goalId);
        }, 220);
      }
    }, STEP_DURATION_MS);
  }, []);

  const driveToGoal = useCallback(
    (goalId: number, overrideStart?: [number, number]) => {
      const goal = JOURNEY_GOALS.find((g) => g.id === goalId);
      if (!goal) {
        return;
      }
      clearTimers();
      pendingDriveRef.current = null;
      setHasStarted(true);
      setOpenModalGoalId(null);
      setTargetGoalId(goalId);
      setIsDriving(false);

      const startPos = overrideStart ?? robotPosRef.current;
      const path = findMazePath(startPos, goal.pos);
      setActivePath(path);

      if (path.length <= 1) {
        setIsCameraLocking(false);
        setLastArrivedGoalId(goalId);
        setVisitedGoalIds((prev) =>
          prev.includes(goalId) ? prev : [...prev, goalId],
        );
        setOpenModalGoalId(goalId);
        return;
      }

      const [r0, c0] = path[0];
      const [r1, c1] = path[1];
      setDesiredHeadingYaw(Math.atan2(c1 - c0, r1 - r0));
      pendingDriveRef.current = { goalId, path };
      setIsCameraLocking(true);

      lockFallbackRef.current = window.setTimeout(() => {
        beginRoverMovement();
      }, 1450);
    },
    [beginRoverMovement, clearTimers],
  );

  const handleStartTour = () => {
    driveToGoal(0);
  };

  const handleNextGoal = () => {
    const baseId = openModalGoalId ?? lastArrivedGoalId ?? -1;
    const nextId = baseId + 1;
    if (nextId < JOURNEY_GOALS.length) {
      driveToGoal(nextId);
    }
  };

  const handleReplay = () => {
    clearTimers();
    setRobotPos(HOME_START_POS);
    robotPosRef.current = HOME_START_POS;
    setVisitedGoalIds([]);
    setLastArrivedGoalId(null);
    setOpenModalGoalId(null);
    setActivePath([]);
    driveToGoal(0, HOME_START_POS);
  };

  const handleResetToIntro = () => {
    clearTimers();
    pendingDriveRef.current = null;
    setHasStarted(false);
    setIsCameraLocking(false);
    setIsDriving(false);
    setDesiredHeadingYaw(null);
    setRobotPos(HOME_START_POS);
    robotPosRef.current = HOME_START_POS;
    setActivePath([]);
    setTargetGoalId(0);
    setVisitedGoalIds([]);
    setLastArrivedGoalId(null);
    setOpenModalGoalId(null);
  };

  if (viewMode === "loading") {
    return <div className="h-[calc(100dvh-4rem)] w-full bg-slate-50 dark:bg-slate-950" />;
  }

  if (viewMode === "classic") {
    return (
      <div className="relative">
        <div className="fixed right-3 bottom-4 z-40 sm:right-4 sm:bottom-5">
          <button
            type="button"
            onClick={switchToMaze}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl bg-gradient-to-r from-sky-600 to-emerald-600 px-3.5 py-2 text-[11px] font-extrabold text-white shadow-xl shadow-sky-500/30 transition-transform hover:scale-105 sm:gap-2 sm:px-4 sm:py-2.5 sm:text-xs"
          >
            <Compass className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            Switch to 3D Maze Tour
          </button>
        </div>
        <HomeView />
      </div>
    );
  }

  const activeGoal = JOURNEY_GOALS.find((g) => g.id === targetGoalId) ?? JOURNEY_GOALS[0];
  const nextPendingGoal =
    lastArrivedGoalId !== null && lastArrivedGoalId < JOURNEY_GOALS.length - 1
      ? JOURNEY_GOALS[lastArrivedGoalId + 1]
      : null;

  return (
    <div className="relative h-[calc(100dvh-4rem)] min-h-[520px] w-full overflow-hidden bg-slate-950 sm:min-h-[580px]">
      <HomeMazeStage3D
        robotPos={robotPos}
        activePath={activePath}
        targetGoalId={targetGoalId}
        visitedGoalIds={visitedGoalIds}
        isCameraLocking={isCameraLocking}
        isDriving={isDriving}
        hasStarted={hasStarted}
        desiredHeadingYaw={desiredHeadingYaw}
        onCameraLocked={beginRoverMovement}
        onSelectGoal={(id) => driveToGoal(id)}
      />

      <div className="pointer-events-none absolute inset-x-0 top-2.5 z-20 flex justify-center px-2.5 sm:top-4 sm:px-6">
        <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1 rounded-2xl border border-slate-200/70 bg-white/85 px-2 py-1.5 shadow-xl backdrop-blur-xl sm:gap-2 sm:px-3.5 sm:py-2 dark:border-slate-700/80 dark:bg-slate-900/85">
          {JOURNEY_GOALS.map((goal) => {
            const isDone = visitedGoalIds.includes(goal.id);
            const isActive = targetGoalId === goal.id && (isDriving || openModalGoalId === goal.id);
            return (
              <button
                key={goal.id}
                type="button"
                onClick={() => driveToGoal(goal.id)}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-xl border px-2 py-1 text-[11px] font-bold transition-all sm:gap-1.5 sm:px-2.5 ${
                  isActive
                    ? "border-sky-400 bg-sky-500/15 text-sky-700 shadow-xs dark:text-sky-300"
                    : isDone
                      ? "border-emerald-400/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : "border-slate-200/80 bg-slate-100/70 text-slate-600 hover:border-sky-400 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                <span
                  style={{ backgroundColor: isDone && !isActive ? "#10b981" : goal.cssColor }}
                  className="flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-extrabold text-white"
                >
                  {isDone && !isActive ? <Check className="h-2.5 w-2.5" /> : goal.id + 1}
                </span>
                <span className="hidden sm:inline">{goal.shortLabel}</span>
              </button>
            );
          })}

          <div className="mx-0.5 hidden h-5 w-px bg-slate-300 sm:block dark:bg-slate-700" />

          {hasStarted && (
            <button
              type="button"
              onClick={handleResetToIntro}
              title="Reset Maze Tour"
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-slate-100/80 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:border-amber-400 hover:text-amber-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={switchToClassic}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100/80 px-2.5 py-1 text-[11px] font-bold text-slate-700 transition-colors hover:border-sky-400 hover:text-sky-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <LayoutList className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Classic Page</span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {!hasStarted && (
          <motion.div
            key="intro-play-overlay"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 18 }}
            transition={{ duration: 0.45 }}
            className="pointer-events-none absolute inset-x-0 bottom-8 z-20 flex flex-col items-center px-3 text-center sm:bottom-12 sm:px-4"
          >
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              className="mb-3 inline-flex max-w-[92vw] items-center gap-1.5 rounded-full border border-sky-400/40 bg-slate-950/80 px-3 py-1 text-[11px] font-bold text-sky-300 shadow-lg backdrop-blur-md sm:gap-2 sm:px-4 sm:py-1.5 sm:text-xs"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-400" />
              <span>AutoNav AI · Press Play to Launch the Autonomous Rover Tour</span>
            </motion.div>

            <div className="pointer-events-auto relative flex items-center justify-center">
              <span className="pointer-events-none absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-400/45" />
              <motion.span
                animate={{ scale: [1, 1.18, 1], opacity: [0.55, 0.12, 0.55] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                className="pointer-events-none absolute -inset-3 rounded-full bg-gradient-to-r from-sky-500/40 via-cyan-400/40 to-emerald-500/40 blur-md"
              />

              <motion.button
                type="button"
                onClick={handleStartTour}
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.95 }}
                animate={{ scale: [1, 1.035, 1] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                className="relative inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-white/30 bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 px-6 py-3 text-sm font-extrabold tracking-wide text-white shadow-2xl shadow-sky-500/45 sm:gap-3 sm:px-10 sm:py-4 sm:text-lg"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-sky-600 shadow-md sm:h-9 sm:w-9">
                  <Play className="ml-0.5 h-4 w-4 fill-current sm:h-5 sm:w-5" />
                </span>
                <span>PLAY MAZE TOUR</span>
                <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
              </motion.button>
            </div>

            <p className="mt-2.5 text-[10px] font-medium text-slate-300 drop-shadow-sm sm:mt-3 sm:text-[11px]">
              5 Interactive Checkpoints · Or click any glowing 3D beacon directly
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {(isCameraLocking || isDriving) && (
          <motion.div
            key="driving-hud"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="pointer-events-none absolute inset-x-0 bottom-8 z-20 flex justify-center px-4"
          >
            <div className="flex max-w-[94vw] items-center gap-2.5 rounded-2xl border border-sky-400/40 bg-slate-950/85 px-3.5 py-2 text-white shadow-2xl backdrop-blur-xl sm:gap-3 sm:px-4 sm:py-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-emerald-500">
                <Bot className={`h-4 w-4 ${isDriving ? "animate-bounce" : "animate-pulse"}`} />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-extrabold sm:text-xs">
                  {isCameraLocking
                    ? `Locking Roof Camera · Target ${activeGoal.code}: ${activeGoal.shortLabel}`
                    : `Navigating to Goal ${activeGoal.code}: ${activeGoal.label}`}
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <div className="h-1.5 w-28 overflow-hidden rounded-full bg-slate-800 sm:w-48">
                    <div
                      style={{
                        width: isCameraLocking
                          ? "18%"
                          : `${
                              driveProgress.total > 0
                                ? Math.min(100, (driveProgress.step / driveProgress.total) * 100)
                                : 0
                            }%`,
                        backgroundColor: activeGoal.cssColor,
                      }}
                      className="h-full rounded-full transition-all duration-150"
                    />
                  </div>
                  <span className="font-mono text-[10px] text-slate-300">
                    {isCameraLocking
                      ? "ALIGNING"
                      : `${driveProgress.step}/${driveProgress.total}`}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {hasStarted && !isCameraLocking && !isDriving && openModalGoalId === null && (
          <motion.div
            key="resume-dock"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            className="pointer-events-none absolute inset-x-0 bottom-8 z-20 flex justify-center px-4"
          >
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-slate-700/80 bg-slate-950/85 p-2 shadow-2xl backdrop-blur-xl">
              {lastArrivedGoalId !== null && (
                <button
                  type="button"
                  onClick={() => setOpenModalGoalId(lastArrivedGoalId)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-100 hover:border-sky-400"
                >
                  Open {JOURNEY_GOALS[lastArrivedGoalId].shortLabel}
                </button>
              )}
              {nextPendingGoal ? (
                <button
                  type="button"
                  onClick={handleNextGoal}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-500 px-4 py-2 text-xs font-extrabold text-white shadow-lg shadow-sky-500/25 transition-transform hover:scale-105"
                >
                  Next: {nextPendingGoal.code} {nextPendingGoal.shortLabel}
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleReplay}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-100 hover:border-sky-400"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Replay
                  </button>
                  <button
                    type="button"
                    onClick={switchToClassic}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-500 px-4 py-2 text-xs font-extrabold text-white shadow-lg shadow-sky-500/25 transition-transform hover:scale-105"
                  >
                    Next · Classic Home
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pointer-events-none absolute inset-x-0 bottom-2 z-10 flex justify-center">
        <a
          href="https://github.com/Tom-Workspace"
          target="_blank"
          rel="noopener noreferrer"
          className="pointer-events-auto text-[10px] font-medium text-slate-400/80 transition-colors hover:text-sky-400"
        >
          Engineered by Eng. Ahmed Elabd
        </a>
      </div>

      <HomeJourneyModal
        goalId={openModalGoalId}
        onClose={() => setOpenModalGoalId(null)}
        onNext={handleNextGoal}
        onReplay={handleReplay}
        onEnterClassic={switchToClassic}
      />
    </div>
  );
}
