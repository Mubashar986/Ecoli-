"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import { UserState } from "@/types/ecoli";
import { VOYAGE_WORLDS } from "@/data/voyage";
import { useAuth } from "@/context/AuthContext";

const STORAGE_KEY = "ecoli_user_state_v1";

const DEFAULT_STATE: UserState = {
  seenEquationIds: [],
  likedEquationIds: [],
  savedEquationIds: [],
  completedLessonIds: [],
  completedUnitIds: [],
  xp: 0,
  streak: 0,
  bestStreak: 0,
  recentLessons: [],
  dismissedCoachmark: false,
};

interface EcoliContextValue {
  state: UserState;
  hydrated: boolean;
  markEquationSeen: (id: string) => void;
  toggleLike: (id: string) => void;
  toggleSave: (id: string) => void;
  resetSeen: () => void;
  dismissCoachmark: () => void;
  completeLesson: (lessonId: string, unitId: string, title: string, scorePct: number, xpEarned: number) => void;
  awardBonusXp: (xpEarned: number) => void;
  resetAllProgress: () => void;
}

const EcoliContext = createContext<EcoliContextValue | null>(null);

export function EcoliProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const activeUserId = user?.id || "default-guest";
  const [state, setState] = useState<UserState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const dirtyRef = useRef(false);

  const mutateState = useCallback((updater: (prev: UserState) => UserState) => {
    dirtyRef.current = true;
    setState(updater);
  }, []);

  useEffect(() => {
    if (authLoading) return;
    let active = true;
    dirtyRef.current = false;
    setHydrated(false);
    const load = async () => {
      try {
        let initial: UserState = DEFAULT_STATE;
        let guestLocal: Partial<UserState> | null = null;
        try {
          const raw = window.localStorage.getItem(STORAGE_KEY);
          if (raw) guestLocal = JSON.parse(raw) as Partial<UserState>;
        } catch {
          // ignore
        }
        if (activeUserId === "default-guest" && guestLocal) {
          initial = { ...DEFAULT_STATE, ...guestLocal };
        }
        const res = await fetch(`/api/progress?userId=${encodeURIComponent(activeUserId)}`);
        if (res.ok && active) {
          const data = await res.json();
          if (data.state) {
            initial = { ...DEFAULT_STATE, ...data.state };
          } else if (activeUserId !== "default-guest" && guestLocal && (guestLocal.xp || 0) > 0) {
            // Migrate guest progress into newly created account instead of wiping it!
            initial = { ...DEFAULT_STATE, ...guestLocal };
            dirtyRef.current = true;
          }
        }
        if (active) setState(initial);
      } catch {
        if (active) setState(DEFAULT_STATE);
      } finally {
        if (active) setHydrated(true);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [activeUserId, authLoading]);

  useEffect(() => {
    if (!hydrated || !dirtyRef.current) return;
    try {
      if (activeUserId === "default-guest") {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      }
      fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ state }),
      }).catch(() => {});
    } catch {
      // ignore errors
    }
  }, [state, hydrated, activeUserId]);

  const markEquationSeen = useCallback((id: string) => {
    mutateState((prev) => {
      if (prev.seenEquationIds.includes(id)) return prev;
      return { ...prev, seenEquationIds: [...prev.seenEquationIds, id] };
    });
  }, [mutateState]);

  const toggleLike = useCallback((id: string) => {
    mutateState((prev) => {
      const exists = prev.likedEquationIds.includes(id);
      return {
        ...prev,
        likedEquationIds: exists
          ? prev.likedEquationIds.filter((x) => x !== id)
          : [...prev.likedEquationIds, id],
      };
    });
  }, [mutateState]);

  const toggleSave = useCallback((id: string) => {
    mutateState((prev) => {
      const exists = prev.savedEquationIds.includes(id);
      return {
        ...prev,
        savedEquationIds: exists
          ? prev.savedEquationIds.filter((x) => x !== id)
          : [...prev.savedEquationIds, id],
      };
    });
  }, [mutateState]);

  const resetSeen = useCallback(() => {
    mutateState((prev) => ({ ...prev, seenEquationIds: [] }));
  }, [mutateState]);

  const dismissCoachmark = useCallback(() => {
    mutateState((prev) => ({ ...prev, dismissedCoachmark: true }));
  }, [mutateState]);

  const completeLesson = useCallback(
    (lessonId: string, unitId: string, title: string, scorePct: number, xpEarned: number) => {
      mutateState((prev) => {
        const alreadyDone = prev.completedLessonIds.includes(lessonId);
        const completedLessonIds = alreadyDone
          ? prev.completedLessonIds
          : [...prev.completedLessonIds, lessonId];

        // Check if all lessons in this unit are now complete
        let unitDone = false;
        for (const w of VOYAGE_WORLDS) {
          const u = w.units.find((x) => x.id === unitId);
          if (u && u.lessons.length > 0) {
            unitDone = u.lessons.every((l) => completedLessonIds.includes(l.id));
            break;
          }
        }

        const completedUnitIds =
          unitDone && !prev.completedUnitIds.includes(unitId)
            ? [...prev.completedUnitIds, unitId]
            : prev.completedUnitIds;

        const todayKey = new Date().toISOString().slice(0, 10);
        const lastKey = prev.recentLessons[0]?.completedAt?.slice(0, 10);
        const nextStreak =
          !lastKey
            ? Math.max(1, prev.streak)
            : lastKey === todayKey
            ? Math.max(1, prev.streak)
            : prev.streak + 1;
        const nextBest = Math.max(nextStreak, prev.bestStreak);

        return {
          ...prev,
          completedLessonIds,
          completedUnitIds,
          xp: alreadyDone ? prev.xp : prev.xp + xpEarned,
          streak: nextStreak,
          bestStreak: nextBest,
          recentLessons: [
            {
              lessonId,
              title,
              scorePct,
              xpEarned,
              completedAt: new Date().toISOString(),
            },
            ...prev.recentLessons.slice(0, 9),
          ],
        };
      });
    },
    [mutateState]
  );

  const awardBonusXp = useCallback(
    (xpEarned: number) => {
      if (xpEarned <= 0) return;
      mutateState((prev) => ({
        ...prev,
        xp: prev.xp + xpEarned,
        streak: Math.max(1, prev.streak),
        bestStreak: Math.max(prev.bestStreak, Math.max(1, prev.streak)),
      }));
    },
    [mutateState]
  );

  const resetAllProgress = useCallback(() => {
    mutateState(() => DEFAULT_STATE);
  }, [mutateState]);

  return (
    <EcoliContext.Provider
      value={{
        state,
        hydrated,
        markEquationSeen,
        toggleLike,
        toggleSave,
        resetSeen,
        dismissCoachmark,
        completeLesson,
        awardBonusXp,
        resetAllProgress,
      }}
    >
      {children}
    </EcoliContext.Provider>
  );
}

export function useEcoli() {
  const ctx = useContext(EcoliContext);
  if (!ctx) throw new Error("useEcoli must be used within EcoliProvider");
  return ctx;
}
