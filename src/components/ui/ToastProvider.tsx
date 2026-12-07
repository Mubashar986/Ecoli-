"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { CheckCircle2, AlertCircle, Info, X, AlertTriangle } from "lucide-react";

type ToastKind = "success" | "error" | "info";

export interface ToastItem {
  id: string;
  kind: ToastKind;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export interface ConfirmOptions {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

interface FeedbackContextValue {
  toast: {
    success: (message: string, opts?: { actionLabel?: string; onAction?: () => void }) => void;
    error: (message: string, opts?: { actionLabel?: string; onAction?: () => void }) => void;
    info: (message: string, opts?: { actionLabel?: string; onAction?: () => void }) => void;
  };
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}

const FeedbackContext = createContext<FeedbackContextValue>({
  toast: {
    success: () => {},
    error: () => {},
    info: () => {},
  },
  confirm: async () => false,
});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<{
    options: ConfirmOptions;
    resolve: (ok: boolean) => void;
  } | null>(null);
  const confirmBtnRef = useRef<HTMLButtonElement | null>(null);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (kind: ToastKind, message: string, opts?: { actionLabel?: string; onAction?: () => void }) => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, kind, message, ...opts }]);
      window.setTimeout(() => dismiss(id), opts?.onAction ? 5200 : 3400);
    },
    [dismiss]
  );

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setConfirmState({ options, resolve });
    });
  }, []);

  const closeConfirm = useCallback(
    (result: boolean) => {
      if (confirmState) {
        confirmState.resolve(result);
        setConfirmState(null);
      }
    },
    [confirmState]
  );

  useEffect(() => {
    if (!confirmState) return;
    confirmBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeConfirm(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmState, closeConfirm]);

  const toastApi = {
    success: (m: string, o?: { actionLabel?: string; onAction?: () => void }) =>
      pushToast("success", m, o),
    error: (m: string, o?: { actionLabel?: string; onAction?: () => void }) =>
      pushToast("error", m, o),
    info: (m: string, o?: { actionLabel?: string; onAction?: () => void }) =>
      pushToast("info", m, o),
  };

  return (
    <FeedbackContext.Provider value={{ toast: toastApi, confirm }}>
      {children}

      {/* Global Toast Stack */}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="fixed top-16 right-4 z-[90] flex flex-col gap-2 w-[min(92vw,380px)] pointer-events-none"
      >
        {toasts.map((t) => {
          const Icon =
            t.kind === "success"
              ? CheckCircle2
              : t.kind === "error"
              ? AlertCircle
              : Info;
          const tone =
            t.kind === "success"
              ? "border-emerald-400/35 bg-[#111512]/95 text-emerald-100"
              : t.kind === "error"
              ? "border-rose-400/40 bg-[#1a1013]/95 text-rose-100"
              : "border-amber-400/35 bg-[#151412]/95 text-stone-100";
          const iconTone =
            t.kind === "success"
              ? "text-emerald-400"
              : t.kind === "error"
              ? "text-rose-400"
              : "text-amber-400";

          return (
            <div
              key={t.id}
              role="status"
              className={`pointer-events-auto flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border backdrop-blur-md shadow-[0_12px_36px_rgba(0,0,0,0.45)] text-xs font-medium animate-fade-up ${tone}`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${iconTone}`} />
              <span className="flex-1 leading-snug">{t.message}</span>
              {t.actionLabel && t.onAction && (
                <button
                  type="button"
                  onClick={() => {
                    t.onAction?.();
                    dismiss(t.id);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 text-amber-200 font-semibold transition shrink-0"
                >
                  {t.actionLabel}
                </button>
              )}
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                aria-label="Dismiss notification"
                className="p-1 rounded-lg text-stone-400 hover:text-white transition shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Global Accessible Confirm Dialog */}
      {confirmState && (
        <div
          className="fixed inset-0 z-[95] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => closeConfirm(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="ecoli-confirm-title"
            aria-describedby="ecoli-confirm-desc"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl bg-[#131318] border border-white/[0.12] p-5 shadow-2xl space-y-4 animate-fade-up"
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  confirmState.options.destructive
                    ? "bg-rose-500/15 text-rose-400 border border-rose-400/25"
                    : "bg-amber-400/15 text-amber-400 border border-amber-400/25"
                }`}
              >
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <h2 id="ecoli-confirm-title" className="text-sm font-bold text-white">
                  {confirmState.options.title}
                </h2>
                <p id="ecoli-confirm-desc" className="text-xs text-stone-400 leading-relaxed">
                  {confirmState.options.description}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => closeConfirm(false)}
                className="px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] text-xs font-semibold text-stone-200 transition"
              >
                {confirmState.options.cancelLabel || "Cancel"}
              </button>
              <button
                ref={confirmBtnRef}
                type="button"
                onClick={() => closeConfirm(true)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  confirmState.options.destructive
                    ? "bg-rose-500 hover:bg-rose-400 text-white"
                    : "bg-amber-400 hover:bg-amber-300 text-stone-950"
                }`}
              >
                {confirmState.options.confirmLabel || "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  return useContext(FeedbackContext);
}
