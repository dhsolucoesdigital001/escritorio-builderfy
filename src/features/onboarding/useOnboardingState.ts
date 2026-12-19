/**
 * useOnboardingState — Tracks whether onboarding has been completed.
 *
 * Uses localStorage so the wizard only shows once per browser.
 * The key is scoped to the Escritorio Builderfy app to avoid collisions.
 */
import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "escritorio-builderfy:onboarding:completed";

const readCompleted = (): boolean => {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
};

const listeners = new Set<() => void>();
let fallbackCompleted: boolean | null = null;

const writeCompleted = (value: boolean): void => {
  fallbackCompleted = value;
  if (typeof window === "undefined") return;
  try {
    if (value) {
      window.localStorage.setItem(STORAGE_KEY, "true");
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Storage might be unavailable in some environments.
  }
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const getSnapshot = (): boolean =>
  fallbackCompleted ?? readCompleted();

export type OnboardingStateReturn = {
  /** Whether the wizard should be shown. */
  showOnboarding: boolean;
  /** Mark onboarding as complete (hides the wizard). */
  completeOnboarding: () => void;
  /** Reset onboarding (shows the wizard again). */
  resetOnboarding: () => void;
};

export const useOnboardingState = (): OnboardingStateReturn => {
  const completed = useSyncExternalStore<boolean | null>(
    subscribe,
    getSnapshot,
    () => null,
  );

  const completeOnboarding = useCallback(() => {
    writeCompleted(true);
  }, []);

  const resetOnboarding = useCallback(() => {
    writeCompleted(false);
  }, []);

  return {
    showOnboarding: completed === false,
    completeOnboarding,
    resetOnboarding,
  };
};
