"use client";

import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { ActiveScreenState, FrontendCommand, Saved3DWorld } from "@/types/tutor";

interface EcoliAppStateContextValue {
  activeScreen: ActiveScreenState;
  updateScreen: (patch: Partial<ActiveScreenState>) => void;
  studioCommand: { expr?: string; params?: Record<string, number>; seq: number } | null;
  executeFrontendCommands: (commands: FrontendCommand[]) => void;
  copilotToast: string | null;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  pendingDrawerPrompt: string | null;
  askEcoliAbout: (prompt: string) => void;
  clearPendingDrawerPrompt: () => void;
  activeCustom3DWorld: Saved3DWorld | null;
  open3DWorldInStudio: (world: Omit<Saved3DWorld, "id"> & { id?: string }) => void;
}

const EcoliAppStateContext = createContext<EcoliAppStateContextValue | null>(null);

export function EcoliAppStateProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [screenPatch, setScreenPatch] = useState<Partial<ActiveScreenState>>({});

  // Clear stale route-specific telemetry/equation context when navigating to a different page
  useEffect(() => {
    setScreenPatch({});
  }, [pathname]);
  const [studioCommand, setStudioCommand] = useState<{
    expr?: string;
    params?: Record<string, number>;
    seq: number;
  } | null>(null);
  const [copilotToast, setCopilotToast] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pendingDrawerPrompt, setPendingDrawerPrompt] = useState<string | null>(null);
  const [activeCustom3DWorld, setActiveCustom3DWorld] = useState<Saved3DWorld | null>(null);

  const updateScreen = useCallback((patch: Partial<ActiveScreenState>) => {
    setScreenPatch((prev) => ({ ...prev, ...patch }));
  }, []);

  const showToast = useCallback((msg: string) => {
    setCopilotToast(msg);
    setTimeout(() => setCopilotToast((curr) => (curr === msg ? null : curr)), 2600);
  }, []);

  const open3DWorldInStudio = useCallback(
    (world: Omit<Saved3DWorld, "id"> & { id?: string }) => {
      const normalized: Saved3DWorld = {
        ...world,
        id: world.id || `custom-${Date.now()}`,
      };
      setActiveCustom3DWorld(normalized);
      try {
        window.sessionStorage.setItem("ecoli_custom_3d_world", JSON.stringify(normalized));
      } catch {
        // ignore storage quota errors
      }
      setDrawerOpen(false);
      router.push("/studio?mode=3d&custom=1");
      showToast(`Opened "${normalized.title}" in Studio`);
    },
    [router, showToast]
  );

  const askEcoliAbout = useCallback((prompt: string) => {
    setPendingDrawerPrompt(prompt);
    setDrawerOpen(true);
  }, []);

  const clearPendingDrawerPrompt = useCallback(() => {
    setPendingDrawerPrompt(null);
  }, []);

  const executeFrontendCommands = useCallback(
    (commands: FrontendCommand[]) => {
      if (!commands || commands.length === 0) return;
      for (const cmd of commands) {
        if (cmd.type === "navigate") {
          setDrawerOpen(false);
          router.push(cmd.href);
          showToast(cmd.reason);
        } else if (cmd.type === "set_studio_expr") {
          setStudioCommand((prev) => ({
            expr: cmd.expr,
            params: prev?.params,
            seq: (prev?.seq ?? 0) + 1,
          }));
          setDrawerOpen(false);
          router.push(`/studio?expr=${encodeURIComponent(cmd.expr)}`);
          showToast(cmd.reason);
        } else if (cmd.type === "set_studio_params") {
          setStudioCommand((prev) => ({
            expr: prev?.expr,
            params: cmd.params,
            seq: (prev?.seq ?? 0) + 1,
          }));
          setDrawerOpen(false);
          if (pathname !== "/studio") router.push("/studio");
          showToast(cmd.reason);
        }
      }
    },
    [router, pathname, showToast]
  );

  const activeScreen: ActiveScreenState = {
    route: pathname || "/",
    ...screenPatch,
  };

  return (
    <EcoliAppStateContext.Provider
      value={{
        activeScreen,
        updateScreen,
        studioCommand,
        executeFrontendCommands,
        copilotToast,
        drawerOpen,
        setDrawerOpen,
        pendingDrawerPrompt,
        askEcoliAbout,
        clearPendingDrawerPrompt,
        activeCustom3DWorld,
        open3DWorldInStudio,
      }}
    >
      {children}
      {copilotToast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[60] px-4 py-2 rounded-full bg-amber-400 text-stone-950 text-xs font-extrabold shadow-[0_8px_30px_rgba(245,158,11,0.4)] pointer-events-none">
          {copilotToast}
        </div>
      )}
    </EcoliAppStateContext.Provider>
  );
}

export function useEcoliAppState() {
  const ctx = useContext(EcoliAppStateContext);
  if (!ctx) throw new Error("useEcoliAppState must be used within EcoliAppStateProvider");
  return ctx;
}
