"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

type ResolvedTheme = "light" | "dark";
type StoredTheme = "light" | "dark" | null;

interface ThemeContextValue {
  theme: ResolvedTheme;
  isSystem: boolean;
  toggleTheme: () => void;
}

const STORAGE_KEY = "color-scheme";

const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  isSystem: true,
  toggleTheme: () => {},
});

function readStoredTheme(): StoredTheme {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    if (value === "light" || value === "dark") {
      return value;
    }
    return null;
  } catch {
    return null;
  }
}

function getSystemTheme(): ResolvedTheme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applySchemeToDom(stored: StoredTheme, resolved: ResolvedTheme): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) {
    meta.content = stored ?? "light dark";
  }
  document.documentElement.classList.toggle("dark", resolved === "dark");
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [stored, setStored] = useState<StoredTheme>(null);
  const [resolved, setResolved] = useState<ResolvedTheme>("dark");

  const syncFromEnvironment = useCallback(() => {
    const nextStored = readStoredTheme();
    const nextResolved = nextStored ?? getSystemTheme();
    setStored(nextStored);
    setResolved(nextResolved);
    applySchemeToDom(nextStored, nextResolved);
  }, []);

  useEffect(() => {
    syncFromEnvironment();

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleMediaChange = () => {
      const currentStored = readStoredTheme();
      const nextResolved = currentStored ?? (mediaQuery.matches ? "dark" : "light");
      setResolved(nextResolved);
      applySchemeToDom(currentStored, nextResolved);
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) {
        syncFromEnvironment();
      }
    };

    mediaQuery.addEventListener("change", handleMediaChange);
    window.addEventListener("storage", handleStorage);
    return () => {
      mediaQuery.removeEventListener("change", handleMediaChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, [syncFromEnvironment]);

  const toggleTheme = useCallback(() => {
    const systemTheme = getSystemTheme();
    const target: ResolvedTheme = resolved === "dark" ? "light" : "dark";
    const nextStored: StoredTheme = target === systemTheme ? null : target;

    try {
      if (nextStored === null) {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        window.localStorage.setItem(STORAGE_KEY, nextStored);
      }
    } catch {
      void 0;
    }

    setStored(nextStored);
    setResolved(target);
    applySchemeToDom(nextStored, target);
  }, [resolved]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: resolved,
      isSystem: stored === null,
      toggleTheme,
    }),
    [resolved, stored, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
