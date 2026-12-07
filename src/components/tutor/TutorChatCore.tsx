"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Send,
  Plus,
  Copy,
  Check,
  RefreshCw,
  ArrowUpRight,
  Sparkles,
  PanelLeft,
  Trash2,
  Pencil,
  X,
  Mic,
  MicOff,
  Volume2,
  ImagePlus,
  Square,
} from "lucide-react";
import { MathText } from "@/components/MathText";
import { TutorWidgets, PopOutArtifact } from "@/components/tutor/TutorWidgets";
import { MarkdownMessage } from "@/components/tutor/MarkdownMessage";
import { LiveArtifactFrame } from "@/components/tutor/LiveArtifactFrame";
import { MermaidBlock } from "@/components/tutor/MermaidBlock";
import { ThreeLiveArtifact } from "@/components/tutor/ThreeLiveArtifact";
import { TutorMessage, TutorSessionSummary, TutorWidget } from "@/types/tutor";
import { useEcoliAppState } from "@/context/EcoliAppStateContext";
import { useAuth } from "@/context/AuthContext";

const STARTERS = [
  "Why does a ball always fall back down? Explain for a 5-year-old",
  "How does Transformer Attention work? Build a live diagram",
  "Create an interactive pendulum simulation and test my intuition",
  "Why is water bent instead of straight like CO₂?",
  "I feel stuck on parabolas—can we make it super simple?",
];

interface TutorChatCoreProps {
  compact?: boolean;
  onNavigate?: () => void;
  externalPrompt?: string | null;
  onExternalPromptConsumed?: () => void;
}

function normalizeActionHref(rawHref: string): string {
  const trimmed = String(rawHref || "").trim();
  if (!trimmed.startsWith("/")) return "/studio";
  const [pathPart, queryPart] = trimmed.split("?");
  const cleanPath = pathPart.replace(/\/+$/, "") || "/";
  const qs = queryPart ? `?${queryPart}` : "";
  if (cleanPath.startsWith("/voyage/")) {
    const seg = cleanPath.split("/")[2];
    return seg ? `/voyage?world=${encodeURIComponent(seg)}` : "/voyage";
  }
  if (cleanPath.startsWith("/studio/")) {
    const seg = cleanPath.split("/")[2] || "";
    return /3d|molecule|ar|vr/i.test(seg) ? "/studio?mode=3d" : `/studio${qs}`;
  }
  return `${cleanPath}${qs}`;
}

export function TutorChatCore({
  compact = false,
  onNavigate,
  externalPrompt,
  onExternalPromptConsumed,
}: TutorChatCoreProps) {
  const router = useRouter();
  const { activeScreen, executeFrontendCommands } = useEcoliAppState();
  const { user } = useAuth();
  const authUserId = user?.id || "default-guest";

  const [sessionId, setSessionId] = useState<string>("");
  const [sessionHydrated, setSessionHydrated] = useState(false);
  const [sessions, setSessions] = useState<TutorSessionSummary[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");

  // Open sidebar by default on desktop non-compact viewports only
  useEffect(() => {
    if (!compact && typeof window !== "undefined" && window.innerWidth >= 768) {
      setSidebarOpen(true);
    }
  }, [compact]);

  // Cleanup speech synthesis, recognition, & active SSE stream on unmount
  const speechRecRef = useRef<{ stop?: () => void } | null>(null);
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      speechRecRef.current?.stop?.();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);
  const [input, setInput] = useState("");
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [popOut, setPopOut] = useState<PopOutArtifact | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusText, setStatusText] = useState("Thinking...");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lastUserPrompt, setLastUserPrompt] = useState<string | null>(null);
  const [messages, setMessages] = useState<TutorMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "What are you curious about today? Ask anything—paste an equation, upload a homework photo, or speak aloud—and we'll build living simulations, diagrams, and real intuition together.",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const fetchSessions = useCallback(async () => {
    try {
      const res = await fetch("/api/tutor/sessions");
      if (res.ok) {
        const data = await res.json();
        setSessions(data.sessions || []);
      }
    } catch {
      // ignore
    }
  }, []);

  const loadSessionMessages = useCallback(async (sid: string) => {
    try {
      const res = await fetch(`/api/tutor?sessionId=${encodeURIComponent(sid)}`);
      const data = await res.json();
      if (Array.isArray(data.messages) && data.messages.length > 0) {
        setMessages(data.messages);
      } else {
        setMessages([
          {
            id: `welcome-${sid}`,
            role: "assistant",
            text: "What are you curious about today? Ask anything and we'll build intuition together.",
          },
        ]);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const key = "ecoli_tutor_session_id";
    let sid = window.localStorage.getItem(key);
    if (!sid) {
      sid = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      window.localStorage.setItem(key, sid);
    }
    setSessionId(sid);
    loadSessionMessages(sid).finally(() => setSessionHydrated(true));
    fetchSessions();
  }, [loadSessionMessages, fetchSessions, authUserId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading]);

  const autoResize = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 148)}px`;
  };

  const startNewChat = () => {
    abortRef.current?.abort();
    const sid = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    window.localStorage.setItem("ecoli_tutor_session_id", sid);
    setSessionId(sid);
    setPopOut(null);
    setLoading(false);
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: "assistant",
        text: "Fresh conversation ready. What idea should we unpack next?",
      },
    ]);
  };

  const selectSession = (sid: string) => {
    abortRef.current?.abort();
    window.localStorage.setItem("ecoli_tutor_session_id", sid);
    setSessionId(sid);
    setPopOut(null);
    if (compact) setSidebarOpen(false);
    loadSessionMessages(sid);
  };

  const deleteSession = async (sid: string) => {
    await fetch(`/api/tutor/sessions?sessionId=${encodeURIComponent(sid)}`, {
      method: "DELETE",
    }).catch(() => {});
    setSessions((prev) => prev.filter((s) => s.sessionId !== sid));
    if (sid === sessionId) startNewChat();
  };

  const stopGenerating = () => {
    abortRef.current?.abort();
    setLoading(false);
  };

  const toggleVoiceInput = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) return;
    if (listening) {
      speechRecRef.current?.stop?.();
      setListening(false);
      return;
    }

    const rec = new SpeechRec() as {
      lang: string;
      interimResults: boolean;
      onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
      stop: () => void;
    };
    speechRecRef.current = rec;
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript;
      if (transcript) setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    setListening(true);
    rec.start();
  };

  const toggleReadAloud = (id: string, text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text.replace(/[*$`#]/g, ""));
    utter.onend = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utter);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setImageDataUrl(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const maybeAutoOpenArtifact = (widgets: TutorWidget[]) => {
    if (compact || typeof window === "undefined" || window.innerWidth < 1100) return;
    const art = widgets.find(
      (w) =>
        w.type === "three_live_scene" ||
        w.type === "live_artifact" ||
        w.type === "mermaid_diagram"
    );
    if (!art) return;
    if (art.type === "three_live_scene") {
      setPopOut({
        kind: "three_live",
        title: art.title,
        caption: art.caption,
        script: art.script,
        sliders: art.sliders,
        hotspots: art.hotspots,
        playPills: art.playPills,
        playChallenge: art.playChallenge,
        fixGoal: art.fixGoal,
        scalePortals: art.scalePortals,
      });
    } else if (art.type === "live_artifact") {
      setPopOut({ kind: "html", title: art.title, caption: art.caption, html: art.html });
    } else if (art.type === "mermaid_diagram") {
      setPopOut({ kind: "mermaid", title: art.title, caption: art.caption, chart: art.chart });
    }
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if ((!trimmed && !imageDataUrl) || loading) return;

    const activeSid = sessionId || `sess-${Date.now()}`;
    const assistantMsgId = `a-${Date.now()}`;
    const attachedImg = imageDataUrl || undefined;
    setLastUserPrompt(trimmed);
    setStatusText("Thinking...");
    setMessages((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        role: "user",
        text: trimmed || "Uploaded an image",
        imageDataUrl: attachedImg,
      },
      { id: assistantMsgId, role: "assistant", text: "" },
    ]);
    setInput("");
    setImageDataUrl(null);
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: activeSid,
          message: trimmed,
          imageDataUrl: attachedImg,
          activeScreen,
          stream: true,
        }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) throw new Error("Stream failed");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const frames = buffer.split("\n\n");
        buffer = frames.pop() || "";

        for (const frame of frames) {
          const lines = frame.split("\n");
          const eventLine = lines.find((l) => l.startsWith("event:"));
          const dataLine = lines.find((l) => l.startsWith("data:"));
          if (!eventLine || !dataLine) continue;

          const eventName = eventLine.replace("event:", "").trim();
          const payload = JSON.parse(dataLine.replace("data:", "").trim());

          if (eventName === "status" && payload.label) {
            setStatusText(payload.label);
          } else if (eventName === "delta" && payload.text) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId ? { ...m, text: m.text + payload.text } : m
              )
            );
          } else if (eventName === "complete") {
            const widgets: TutorWidget[] = payload.widgets || [];
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId
                  ? {
                      ...m,
                      text: payload.text || m.text,
                      formulaLatex: payload.formulaLatex,
                      widgets,
                      appActions: payload.appActions || [],
                      followUps: payload.followUps || [],
                    }
                  : m
              )
            );
            maybeAutoOpenArtifact(widgets);
            if (Array.isArray(payload.frontendCommands) && payload.frontendCommands.length > 0) {
              executeFrontendCommands(payload.frontendCommands);
            }
          } else if (eventName === "error") {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId
                  ? {
                      ...m,
                      text:
                        payload.message ||
                        "I hit a brief connection issue. Tap Regenerate to try again.",
                      error: true,
                    }
                  : m
              )
            );
          }
        }
      }

      fetchSessions();
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsgId
            ? {
                ...m,
                text: "I hit a brief connection bump. Tap Regenerate and we'll pick up right where we left off.",
                error: true,
              }
            : m
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1600);
  };

  const commitRename = async (sid: string) => {
    const nextTitle = renameDraft.trim();
    setRenamingId(null);
    if (!nextTitle) return;
    setSessions((prev) =>
      prev.map((s) => (s.sessionId === sid ? { ...s, title: nextTitle } : s))
    );
    await fetch("/api/tutor/sessions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: sid, title: nextTitle }),
    }).catch(() => {});
  };

  // Auto-send external prompt (e.g. from clicking a 3D mesh or Discovery Quest in Studio)
  const lastConsumedPromptRef = useRef<string | null>(null);
  useEffect(() => {
    if (
      externalPrompt &&
      sessionId &&
      sessionHydrated &&
      !loading &&
      externalPrompt !== lastConsumedPromptRef.current
    ) {
      lastConsumedPromptRef.current = externalPrompt;
      onExternalPromptConsumed?.();
      void sendMessage(externalPrompt);
      setTimeout(() => {
        if (lastConsumedPromptRef.current === externalPrompt) {
          lastConsumedPromptRef.current = null;
        }
      }, 500);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalPrompt, sessionId, sessionHydrated, loading]);

  return (
    <div className="relative flex-1 flex min-h-0 bg-[#09090b]">
      {/* Persistent Collapsible Left Sidebar (Desktop docked + Mobile slide-over) */}
      {sidebarOpen && (
        <aside
          className={`${
            compact
              ? "absolute inset-y-0 left-0 z-30 w-64 shadow-2xl"
              : "absolute inset-y-0 left-0 z-30 w-64 shadow-2xl md:static md:shadow-none shrink-0"
          } flex flex-col bg-[#0d0d10] border-r border-white/[0.07]`}
        >
          <div className="p-3 flex items-center justify-between gap-2 border-b border-white/[0.06]">
            <button
              type="button"
              onClick={startNewChat}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] text-xs font-semibold text-stone-100 transition"
            >
              <Plus className="w-3.5 h-3.5 text-amber-400" /> New chat
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Hide sidebar"
              className="p-2 rounded-xl text-stone-400 hover:text-white hover:bg-white/[0.06]"
            >
              <PanelLeft className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            <p className="px-2.5 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-stone-500">
              Recent chats
            </p>
            {sessions.length === 0 ? (
              <p className="text-xs text-stone-500 px-2.5 py-4">No conversations yet.</p>
            ) : (
              sessions.map((s) => (
                <div
                  key={s.sessionId}
                  className={`group flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-xl transition ${
                    s.sessionId === sessionId
                      ? "bg-white/[0.09] text-white"
                      : "text-stone-400 hover:bg-white/[0.04] hover:text-stone-100"
                  }`}
                >
                  {renamingId === s.sessionId ? (
                    <input
                      type="text"
                      autoFocus
                      value={renameDraft}
                      onChange={(e) => setRenameDraft(e.target.value)}
                      onBlur={() => commitRename(s.sessionId)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") commitRename(s.sessionId);
                        if (e.key === "Escape") setRenamingId(null);
                      }}
                      className="flex-1 min-w-0 bg-black/50 border border-amber-400/40 rounded px-1.5 py-0.5 text-xs text-white outline-none"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => selectSession(s.sessionId)}
                      className="flex-1 text-left min-w-0"
                    >
                      <p className="text-xs font-medium truncate">{s.title}</p>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setRenamingId(s.sessionId);
                      setRenameDraft(s.title);
                    }}
                    aria-label="Rename conversation"
                    className="opacity-70 md:opacity-0 md:group-hover:opacity-100 p-1 rounded text-stone-500 hover:text-amber-300 transition shrink-0"
                  >
                    <Pencil className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSession(s.sessionId)}
                    aria-label="Delete conversation"
                    className="opacity-70 md:opacity-0 md:group-hover:opacity-100 p-1 rounded text-stone-500 hover:text-rose-400 transition shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </aside>
      )}

      {/* Center Flexible Chat Column */}
      <div className="relative flex-1 flex flex-col min-w-0 min-h-0">
        {!sidebarOpen && (
          <div className="px-4 py-2 border-b border-white/[0.06] flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                fetchSessions();
                setSidebarOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs text-stone-400 hover:text-white hover:bg-white/[0.06] transition"
            >
              <PanelLeft className="w-3.5 h-3.5" /> Chats ({sessions.length})
            </button>
            <button
              type="button"
              onClick={startNewChat}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-stone-300 hover:text-white hover:bg-white/[0.06] transition"
            >
              <Plus className="w-3.5 h-3.5" /> New
            </button>
          </div>
        )}

        {/* Chat Stream — Borderless Claude-style Assistant Prose */}
        <div
          ref={scrollRef}
          aria-live="polite"
          className={`flex-1 overflow-y-auto ${compact ? "px-4 py-4" : "px-5 md:px-10 py-8"}`}
        >
          <div className={`${compact ? "" : "max-w-3xl mx-auto"} space-y-7`}>
            {messages.map((msg, idx) => {
              const isLast = idx === messages.length - 1;
              const isStreamingEmpty = msg.role === "assistant" && msg.text === "" && loading;
              if (isStreamingEmpty) return null;

              if (msg.role === "user") {
                return (
                  <div key={msg.id} className="group flex flex-col items-end gap-1">
                    <div className="max-w-[85%] rounded-2xl bg-[#1b1a18] border border-white/[0.09] px-4 py-3 text-[14.5px] text-stone-100 leading-relaxed">
                      {msg.imageDataUrl && (
                        <img
                          src={msg.imageDataUrl}
                          alt="Uploaded problem"
                          className="mb-2.5 max-h-44 rounded-xl border border-white/10 object-contain"
                        />
                      )}
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setInput(msg.text);
                        textareaRef.current?.focus();
                      }}
                      className="opacity-0 group-hover:opacity-100 inline-flex items-center gap-1 text-[11px] text-stone-500 hover:text-amber-300 transition px-1"
                    >
                      <Pencil className="w-3 h-3" /> Edit & resend
                    </button>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="space-y-3">
                  <div className={msg.error ? "rounded-2xl bg-rose-950/35 border border-rose-400/30 p-4" : ""}>
                    <MarkdownMessage content={msg.text} />

                    {msg.formulaLatex && (
                      <div className="mt-3.5 py-3.5 px-4 rounded-xl bg-[#111115] border border-white/[0.08] text-center text-base sm:text-lg text-white overflow-x-auto no-scrollbar">
                        <MathText latex={msg.formulaLatex} display />
                      </div>
                    )}

                    {msg.widgets && msg.widgets.length > 0 && (
                      <TutorWidgets
                        widgets={msg.widgets}
                        onQuickReply={(reply) => sendMessage(reply)}
                        onPopOutArtifact={(art) => setPopOut(art)}
                      />
                    )}

                    {msg.appActions && msg.appActions.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-4">
                        {msg.appActions.map((act, aIdx) => {
                          const safeHref = normalizeActionHref(act.href);
                          return (
                            <button
                              key={aIdx}
                              type="button"
                              onClick={() => {
                                onNavigate?.();
                                router.push(safeHref);
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400/10 hover:bg-amber-400/20 border border-amber-400/25 text-xs font-semibold text-amber-200 transition cursor-pointer"
                            >
                              {act.label}
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {msg.text && (
                      <div className="mt-3 flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.id, msg.text)}
                          className="inline-flex items-center gap-1 text-[11px] text-stone-500 hover:text-stone-200 transition"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" /> Copy
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleReadAloud(msg.id, msg.text)}
                          className={`inline-flex items-center gap-1 text-[11px] transition ${
                            speakingId === msg.id
                              ? "text-amber-300 font-semibold"
                              : "text-stone-500 hover:text-stone-200"
                          }`}
                        >
                          <Volume2 className="w-3 h-3" />
                          {speakingId === msg.id ? "Stop" : "Listen"}
                        </button>
                        {isLast && lastUserPrompt && !loading && (
                          <button
                            type="button"
                            onClick={() => sendMessage(lastUserPrompt)}
                            className="inline-flex items-center gap-1 text-[11px] text-stone-500 hover:text-amber-300 transition"
                          >
                            <RefreshCw className="w-3 h-3" /> Regenerate
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {isLast && !loading && msg.followUps && msg.followUps.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {msg.followUps.map((f, fIdx) => (
                        <button
                          key={fIdx}
                          type="button"
                          onClick={() => sendMessage(f)}
                          className="px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.09] hover:border-amber-400/40 text-xs text-stone-300 hover:text-white transition"
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {messages.length === 1 && !loading && (
              <div className="grid sm:grid-cols-2 gap-2.5 pt-2">
                {STARTERS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => sendMessage(s)}
                    className="px-4 py-3 rounded-2xl bg-[#121216] hover:bg-[#18181e] border border-white/[0.08] hover:border-amber-400/35 text-xs text-stone-200 font-medium transition text-left leading-relaxed"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div className="inline-flex items-center gap-2.5 text-xs text-stone-400">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" />
                <span>{statusText}</span>
              </div>
            )}
          </div>
        </div>

        {/* Floating-Feel Editorial Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="px-4 pb-4 pt-2 bg-gradient-to-t from-[#09090b] via-[#09090b] to-transparent shrink-0"
        >
          <div className={`${compact ? "" : "max-w-3xl mx-auto"} space-y-2`}>
            {imageDataUrl && (
              <div className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white/[0.05] border border-white/10">
                <img src={imageDataUrl} alt="Attachment preview" className="w-8 h-8 rounded object-cover" />
                <span className="text-xs text-stone-300">Image attached</span>
                <button
                  type="button"
                  onClick={() => setImageDataUrl(null)}
                  className="text-stone-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="flex items-end gap-1.5 rounded-2xl bg-[#141418] border border-white/[0.11] focus-within:border-amber-400/55 px-3 py-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.45)] transition">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Upload homework or equation photo"
                aria-label="Upload image"
                className="w-8 h-8 rounded-xl text-stone-400 hover:text-white hover:bg-white/[0.06] flex items-center justify-center shrink-0 transition"
              >
                <ImagePlus className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={toggleVoiceInput}
                title={listening ? "Stop voice input" : "Speak your question"}
                aria-label={listening ? "Stop voice input" : "Speak your question"}
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition ${
                  listening
                    ? "bg-rose-500/20 text-rose-300 animate-pulse"
                    : "text-stone-400 hover:text-white hover:bg-white/[0.06]"
                }`}
              >
                {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  autoResize();
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage(input);
                  }
                }}
                placeholder="Ask anything, upload a problem, or share your prediction..."
                aria-label="Message Ecoli"
                className="flex-1 bg-transparent text-sm text-white placeholder:text-stone-500 resize-none focus:outline-none py-1 px-1 max-h-36 leading-relaxed"
              />

              {loading ? (
                <button
                  type="button"
                  onClick={stopGenerating}
                  aria-label="Stop generating"
                  className="w-9 h-9 rounded-xl bg-stone-200 hover:bg-white text-stone-950 flex items-center justify-center shrink-0 transition"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim() && !imageDataUrl}
                  aria-label="Send message"
                  className="w-9 h-9 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 flex items-center justify-center shrink-0 disabled:opacity-35 transition"
                >
                  <Send className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </form>
      </div>

      {/* Expanded Artifact Canvas (Desktop side-by-side + Mobile/Compact fullscreen modal!) */}
      {popOut && (
        <aside
          role="dialog"
          aria-label={popOut.title}
          className={
            compact
              ? "fixed inset-0 z-[75] bg-[#0c0c0f] flex flex-col"
              : "fixed inset-0 z-[75] lg:static lg:z-auto lg:w-[480px] xl:w-[540px] lg:border-l border-white/[0.08] bg-[#0c0c0f] flex flex-col shrink-0"
          }
        >
          <header className="px-4 h-12 border-b border-white/[0.07] flex items-center justify-between shrink-0">
            <span className="text-xs font-semibold text-amber-300 truncate">{popOut.title}</span>
            <button
              type="button"
              onClick={() => setPopOut(null)}
              aria-label="Close Artifact Canvas"
              className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-white/[0.06]"
            >
              <X className="w-4 h-4" />
            </button>
          </header>
          <div className="flex-1 overflow-y-auto p-4">
            {popOut.kind === "html" ? (
              <LiveArtifactFrame
                title={popOut.title}
                caption={popOut.caption}
                html={popOut.html}
                height={540}
              />
            ) : popOut.kind === "three_live" ? (
              <ThreeLiveArtifact
                title={popOut.title}
                caption={popOut.caption}
                script={popOut.script}
                sliders={popOut.sliders}
                hotspots={popOut.hotspots}
                playPills={popOut.playPills}
                playChallenge={popOut.playChallenge}
                fixGoal={popOut.fixGoal}
                scalePortals={popOut.scalePortals}
                height={440}
                onMeshClick={(_name, prompt) => {
                  setPopOut(null);
                  void sendMessage(prompt);
                }}
              />
            ) : (
              <MermaidBlock
                title={popOut.title}
                chart={popOut.chart}
                caption={popOut.caption}
              />
            )}
          </div>
        </aside>
      )}
    </div>
  );
}
