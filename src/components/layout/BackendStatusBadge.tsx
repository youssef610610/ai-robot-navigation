"use client";

import { useCallback, useEffect, useState } from "react";
import { Activity, AlertCircle, RefreshCw } from "lucide-react";

import { navigationApi } from "@/lib/api/client";
import type { HealthResponse } from "@/types/api";

export function BackendStatusBadge() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [offline, setOffline] = useState(false);
  const [checking, setChecking] = useState(true);

  const checkHealth = useCallback(async () => {
    setChecking(true);
    try {
      const response = await navigationApi.getHealth();
      setHealth(response);
      setOffline(false);
    } catch {
      setHealth(null);
      setOffline(true);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    void checkHealth();
    const timer = window.setInterval(() => {
      void checkHealth();
    }, 15000);
    return () => window.clearInterval(timer);
  }, [checkHealth]);

  return (
    <button
      type="button"
      onClick={() => void checkHealth()}
      title="Click to re-check FastAPI backend connection"
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2 py-1 text-xs font-medium transition-colors sm:gap-2 sm:px-3 ${
        offline
          ? "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-300"
          : "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-300"
      }`}
    >
      {checking && !health && !offline ? (
        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
      ) : offline ? (
        <AlertCircle className="h-3.5 w-3.5" />
      ) : (
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
      )}
      <span className="hidden sm:inline">
        {offline
          ? "API Offline"
          : health
            ? health.ml_model_loaded
              ? "API + ML Ready"
              : "API Connected"
            : "Checking API"}
      </span>
      <Activity className="h-3 w-3 opacity-70 sm:hidden" />
    </button>
  );
}
