"use client";

import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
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
  Search,
  CheckCircle2,
  AlertCircle,
  Camera,
  Headphones,
  FileText,
  AudioLines,
} from "lucide-react";
import { MathText } from "@/components/MathText";
import { TutorWidgets, PopOutArtifact } from "@/components/tutor/TutorWidgets";
import { MarkdownMessage } from "@/components/tutor/MarkdownMessage";
import { LiveArtifactFrame } from "@/components/tutor/LiveArtifactFrame";

const MermaidBlock = dynamic(
  () => import("@/components/tutor/MermaidBlock").then((m) => m.MermaidBlock),
  { ssr: false }
);
const ThreeLiveArtifact = dynamic(
  () => import("@/components/tutor/ThreeLiveArtifact").then((m) => m.ThreeLiveArtifact),
  { ssr: false }
);
const LiveVoiceOverlay = dynamic(
  () => import("@/components/tutor/LiveVoiceOverlay").then((m) => m.LiveVoiceOverlay),
  { ssr: false }
);
const LectureNoteTakerModal = dynamic(
  () =>
    import("@/components/tutor/LectureNoteTakerModal").then((m) => m.LectureNoteTakerModal),
  { ssr: false }
);
const PronunciationCoachModal = dynamic(
  () =>
    import("@/components/tutor/PronunciationCoachModal").then(
      (m) => m.PronunciationCoachModal
    ),
  { ssr: false }
);
import { useLiveVoiceTutor } from "@/hooks/useLiveVoiceTutor";
import { getSpeechLanguage } from "@/lib/languages";
import { toSpokenStemText, spokenToLatex } from "@/lib/spokenMath";
import { VoiceTutorMode, TutorEmotionTag } from "@/harness/runtime";
import { TutorMessage, TutorSessionSummary, TutorWidget } from "@/types/tutor";
import { useEcoliAppState } from "@/context/EcoliAppStateContext";
import { useEcoli } from "@/context/EcoliContext";
import { useAuth } from "@/context/AuthContext";
import { useFeedback } from "@/components/ui/ToastProvider";

interface StarterPrompt {
  subject: "Physics" | "Chemistry" | "Biology" | "Math" | "AI & Code";
  title: string;
  prompt: string;
  tag: string;
}

const STARTERS: StarterPrompt[] = [
  {
    subject: "Physics",
    title: "Interactive Pendulum Lab",
    prompt: "Create an interactive pendulum simulation and test my intuition",
    tag: "Live Sim",
  },
  {
    subject: "Chemistry",
    title: "Why is Water Bent (104.5°)?",
    prompt: "Build a 3D water molecule and explain why it's bent instead of straight like CO2",
    tag: "3D Model",
  },
  {
    subject: "Biology",
    title: "DNA to Protein in 3D",
    prompt: "Create a 3D simulation of transcription and how a cell makes protein",
    tag: "3D Model",
  },
  {
    subject: "Math",
    title: "Master Parabolas Visually",
    prompt: "Graph y = x^2 - 4x + 3 and show me how changing each number shifts the curve",
    tag: "Live Graph",
  },
  {
    subject: "AI & Code",
    title: "How Transformer Attention Works",
    prompt: "How does Transformer Attention work? Build a clear interactive diagram",
    tag: "Diagram",
  },
  {
    subject: "Physics",
    title: "Why Orbiting Satellites Don't Fall",
    prompt: "Why don't satellites fall straight down to Earth? Explain step by step",
    tag: "Intuition",
  },
];

const SUBJECT_TABS = ["All", "Physics", "Chemistry", "Biology", "Math", "AI & Code"] as const;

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
  const { awardBonusXp } = useEcoli();
  const { user, openAuthModal } = useAuth();
  const { toast, confirm } = useFeedback();
  const authUserId = user?.id || "default-guest";
  const sessionStorageKey = `ecoli_tutor_session_id_${authUserId}`;

  const [liveVoiceOpen, setLiveVoiceOpen] = useState(false);
  const [lectureOpen, setLectureOpen] = useState(false);
  const [pronunciationOpen, setPronunciationOpen] = useState(false);
  const [voiceMode, setVoiceMode] = useState<VoiceTutorMode>("free");
  const [languageCode, setLanguageCode] = useState<string>("en");
  const [studentGrade, setStudentGrade] = useState<string>("Class 11–12");

  useEffect(() => {
    try {
      const savedGrade = window.localStorage.getItem("ecoli_student_grade_v1");
      if (savedGrade) setStudentGrade(savedGrade);
    } catch {
      // ignore
    }
  }, []);

  const handleGradeChange = (grade: string) => {
    setStudentGrade(grade);
    try {
      window.localStorage.setItem("ecoli_student_grade_v1", grade);
    } catch {
      // ignore
    }
  };
  const [memoryBanner, setMemoryBanner] = useState<{
    greeting: string;
    warmUpPrompt: string | null;
    dueReviewCount: number;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/tutor/memory")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data?.greeting) {
          setMemoryBanner({
            greeting: data.greeting,
            warmUpPrompt: data.warmUpPrompt || null,
            dueReviewCount: data.dueReviewCount || 0,
          });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [authUserId]);

  useEffect(() => {
    try {
      const savedLang = window.localStorage.getItem("ecoli_speech_lang_v1");
      if (savedLang) setLanguageCode(savedLang);
    } catch {
      // ignore
    }
  }, []);

  const handleLanguageChange = useCallback((code: string) => {
    setLanguageCode(code);
    try {
      window.localStorage.setItem("ecoli_speech_lang_v1", code);
    } catch {
      // ignore
    }
  }, []);

  const [sessionId, setSessionId] = useState<string>("");
  const [sessionHydrated, setSessionHydrated] = useState(false);
  const [sessions, setSessions] = useState<TutorSessionSummary[]>([]);
  const [sessionQuery, setSessionQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [activeSubject, setActiveSubject] = useState<(typeof SUBJECT_TABS)[number]>("All");

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!compact && window.innerWidth >= 768) {
      setSidebarOpen(true);
    }
    const onResize = () => {
      if (window.innerWidth < 768) setSidebarOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [compact]);

  const speechRecRef = useRef<{ stop?: () => void; abort?: () => void } | null>(null);
  const chatRecorderRef = useRef<MediaRecorder | null>(null);
  const chatAudioChunksRef = useRef<Blob[]>([]);
  const chatTtsAudioRef = useRef<HTMLAudioElement | null>(null);
  const voiceBaseInputRef = useRef<string>("");
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      speechRecRef.current?.abort?.();
      if (chatRecorderRef.current && chatRecorderRef.current.state !== "inactive") {
        try {
          chatRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (chatTtsAudioRef.current) {
        try {
          chatTtsAudioRef.current.pause();
        } catch {
          // ignore
        }
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const [input, setInput] = useState("");
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [listening, setListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [popOut, setPopOut] = useState<PopOutArtifact | null>(null);
  const [loading, setLoading] = useState(false);
  const [activitySteps, setActivitySteps] = useState<Array<{ label: string; done: boolean }>>([]);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lastUserPrompt, setLastUserPrompt] = useState<string | null>(null);
  const [messages, setMessages] = useState<TutorMessage[]>([]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Elapsed timer while AI is working
  useEffect(() => {
    if (!loading) {
      setElapsedSec(0);
      return;
    }
    const started = Date.now();
    const timer = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - started) / 1000));
    }, 500);
    return () => window.clearInterval(timer);
  }, [loading]);

  const pushActivityStep = useCallback((label: string) => {
    setActivitySteps((prev) => {
      if (prev.length > 0 && prev[prev.length - 1].label === label) return prev;
      return [
        ...prev.map((s) => ({ ...s, done: true })),
        { label, done: false },
      ];
    });
  }, []);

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
        const lastUser = [...data.messages].reverse().find((m: TutorMessage) => m.role === "user");
        if (lastUser) setLastUserPrompt(lastUser.text);
      } else {
        setMessages([]);
        setLastUserPrompt(null);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    let sid = window.localStorage.getItem(sessionStorageKey);
    if (!sid) {
      sid = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      window.localStorage.setItem(sessionStorageKey, sid);
    }
    setSessionId(sid);
    loadSessionMessages(sid).finally(() => setSessionHydrated(true));
    fetchSessions();
  }, [loadSessionMessages, fetchSessions, sessionStorageKey]);

  useEffect(() => {
    if (!scrollRef.current) return;
    if (messages.length === 0 && !loading) {
      scrollRef.current.scrollTop = 0;
      return;
    }
    scrollRef.current.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading, activitySteps]);

  const autoResize = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 148)}px`;
  };

  const startNewChat = () => {
    abortRef.current?.abort();
    const sid = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    window.localStorage.setItem(sessionStorageKey, sid);
    setSessionId(sid);
    setPopOut(null);
    setLoading(false);
    setActivitySteps([]);
    setLastUserPrompt(null);
    setMessages([]);
  };

  const selectSession = (sid: string) => {
    abortRef.current?.abort();
    window.localStorage.setItem(sessionStorageKey, sid);
    setSessionId(sid);
    setPopOut(null);
    if (compact) setSidebarOpen(false);
    loadSessionMessages(sid);
  };

  const deleteSession = async (sid: string, title: string) => {
    const ok = await confirm({
      title: "Delete conversation?",
      description: `"${title}" and its messages will be permanently removed.`,
      confirmLabel: "Delete",
      destructive: true,
    });
    if (!ok) return;

    await fetch(`/api/tutor/sessions?sessionId=${encodeURIComponent(sid)}`, {
      method: "DELETE",
    }).catch(() => {});
    setSessions((prev) => prev.filter((s) => s.sessionId !== sid));
    toast.info("Conversation deleted.");
    if (sid === sessionId) startNewChat();
  };

  const stopGenerating = () => {
    abortRef.current?.abort();
    setLoading(false);
    setActivitySteps([]);
    toast.info("Stopped generating.");
  };

  // Unified Chat Input Box Mic: uses IndicConformer/Whisper ASR when server is online, else calibrated Web Speech in selected language
  const toggleVoiceInput = async () => {
    // Path A: Server ASR (IndicConformer / Whisper) when running
    if (liveVoiceRef.current?.engineInfo.engine !== "browser-live") {
      if (listening && chatRecorderRef.current && chatRecorderRef.current.state !== "inactive") {
        chatRecorderRef.current.stop();
        setListening(false);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        chatAudioChunksRef.current = [];
        recorder.ondataavailable = (ev) => {
          if (ev.data.size > 0) chatAudioChunksRef.current.push(ev.data);
        };
        recorder.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop());
          const blob = new Blob(chatAudioChunksRef.current, {
            type: recorder.mimeType || "audio/webm",
          });
          if (blob.size < 800) return;
          const form = new FormData();
          form.append("audio", blob, "dictation.webm");
          form.append("lang", languageCode);
          form.append("decoding", "rnnt");
          try {
            const res = await fetch("/api/speech/transcribe", { method: "POST", body: form });
            const data = await res.json();
            if (data?.text) {
              setInput((prev) => (prev.trim() ? `${prev.trim()} ${data.text}` : data.text));
              requestAnimationFrame(autoResize);
            }
          } catch {
            toast.error("Could not transcribe speech right now.");
          }
        };
        chatRecorderRef.current = recorder;
        recorder.start();
        setListening(true);
        return;
      } catch {
        toast.error("Microphone permission blocked. Allow mic access in your browser.");
        return;
      }
    }

    // Path B: Calibrated Browser Web Speech in the student's selected language
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      toast.info("Voice input isn't supported in this browser. Try Chrome or Edge, or type your question.");
      return;
    }
    if (listening) {
      speechRecRef.current?.stop?.();
      setListening(false);
      return;
    }

    type RecResult = { isFinal: boolean; 0: { transcript: string } };
    const rec = new SpeechRec() as {
      lang: string;
      continuous: boolean;
      interimResults: boolean;
      onresult: (e: { results: ArrayLike<RecResult> }) => void;
      onerror: (e: { error?: string }) => void;
      onend: () => void;
      start: () => void;
      stop: () => void;
      abort: () => void;
    };

    voiceBaseInputRef.current = input.trim();
    speechRecRef.current = rec;
    rec.lang = getSpeechLanguage(languageCode).bcp47;
    rec.continuous = false;
    rec.interimResults = true;

    rec.onresult = (e) => {
      let spoken = "";
      for (let i = 0; i < e.results.length; i++) {
        spoken += e.results[i]?.[0]?.transcript || "";
      }
      const cleanSpoken = spoken.trim();
      const base = voiceBaseInputRef.current;
      setInput(base ? `${base} ${cleanSpoken}` : cleanSpoken);
      requestAnimationFrame(autoResize);
    };

    rec.onerror = (e) => {
      setListening(false);
      if (e?.error === "not-allowed" || e?.error === "service-not-allowed") {
        toast.error("Microphone access was blocked. Allow mic permission in your browser to use voice.");
      } else if (e?.error && e.error !== "no-speech" && e.error !== "aborted") {
        toast.error("Couldn't hear clearly — please try speaking again.");
      }
    };
    rec.onend = () => setListening(false);
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  };

  // Real Neural TTS Read-Aloud (Edge Neural TTS / Indic Parler-TTS -> browser fallback)
  const toggleReadAloud = async (id: string, text: string) => {
    if (chatTtsAudioRef.current) {
      try {
        chatTtsAudioRef.current.pause();
      } catch {
        // ignore
      }
      chatTtsAudioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (speakingId === id) {
      setSpeakingId(null);
      return;
    }

    setSpeakingId(id);
    try {
      const res = await fetch("/api/speech/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, lang: "auto", emotion: "warm_teacher" }),
      });
      const ctype = res.headers.get("content-type") || "";
      if (res.ok && ctype.startsWith("audio/")) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        chatTtsAudioRef.current = audio;
        audio.onended = () => {
          URL.revokeObjectURL(url);
          chatTtsAudioRef.current = null;
          setSpeakingId(null);
        };
        audio.onerror = () => {
          URL.revokeObjectURL(url);
          chatTtsAudioRef.current = null;
          setSpeakingId(null);
        };
        await audio.play();
        return;
      }
    } catch {
      // fall through cleanly to browser speechSynthesis
    }

    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSpeakingId(null);
      toast.info("Read-aloud isn't supported in this browser.");
      return;
    }
    const utter = new SpeechSynthesisUtterance(toSpokenStemText(text));
    utter.lang = getSpeechLanguage(languageCode).bcp47;
    utter.onend = () => setSpeakingId(null);
    utter.onerror = () => setSpeakingId(null);
    window.speechSynthesis.speak(utter);
  };

  const loadImageFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file (PNG, JPG, or WebP).");
      return;
    }
    if (file.size > 4_000_000) {
      toast.error("Image is too large — please keep homework photos under 4 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setImageDataUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) loadImageFile(file);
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

  const sendMessage = async (
    text: string,
    opts?: {
      replaceAssistantId?: string;
      voiceMode?: VoiceTutorMode;
      languageCode?: string;
      interruptedAfter?: string;
      imageDataUrlOverride?: string;
    }
  ): Promise<string | null> => {
    const trimmed = text.trim();
    const attachedImg = opts?.replaceAssistantId
      ? undefined
      : opts?.imageDataUrlOverride || imageDataUrl || undefined;
    if ((!trimmed && !attachedImg) || loading) return null;

    const activeSid = sessionId || `sess-${Date.now()}`;
    const assistantMsgId = opts?.replaceAssistantId || `a-${Date.now()}`;
    setLastUserPrompt(trimmed);
    setActivitySteps([{ label: "Understanding your question...", done: false }]);

    if (opts?.replaceAssistantId) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === opts.replaceAssistantId
            ? {
                ...m,
                text: "",
                error: false,
                retryPrompt: undefined,
                widgets: undefined,
                formulaLatex: undefined,
                appActions: undefined,
                followUps: undefined,
              }
            : m
        )
      );
    } else {
      setMessages((prev) => [
        ...prev,
        {
          id: `u-${Date.now()}`,
          role: "user",
          text: trimmed || "Uploaded a homework photo",
          imageDataUrl: attachedImg,
        },
        { id: assistantMsgId, role: "assistant", text: "" },
      ]);
      setInput("");
      setImageDataUrl(null);
      if (textareaRef.current) textareaRef.current.style.height = "auto";
    }
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;
    let completedText: string | null = null;
    let completedEmotion: TutorEmotionTag = "warm_teacher";

    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: activeSid,
          message: trimmed,
          imageDataUrl: attachedImg,
          activeScreen,
          voiceMode: opts?.voiceMode,
          languageCode: opts?.languageCode,
          studentGrade,
          interruptedAfter: opts?.interruptedAfter,
          stream: true,
        }),
        signal: controller.signal,
      });

      if (res.status === 401) {
        openAuthModal();
        throw new Error("Your session expired. Please sign in to continue chatting.");
      }
      if (res.status === 429) {
        throw new Error("You're asking super fast! Give me a few seconds and try again.");
      }
      if (!res.ok || !res.body) throw new Error("Connection interrupted");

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
            pushActivityStep(payload.label);
          } else if (eventName === "delta" && payload.text) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId ? { ...m, text: m.text + payload.text } : m
              )
            );
          } else if (eventName === "complete") {
            const widgets: TutorWidget[] = payload.widgets || [];
            completedText = payload.text || completedText;
            if (payload.emotionTag) completedEmotion = payload.emotionTag;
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
                      error: false,
                      retryPrompt: undefined,
                    }
                  : m
              )
            );
            maybeAutoOpenArtifact(widgets);
            if (payload.celebrate?.xp) {
              awardBonusXp(Number(payload.celebrate.xp) || 15);
              toast.success(`${payload.celebrate.label} +${payload.celebrate.xp} XP`);
            }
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
                        "I hit a brief connection slowdown. Tap Try again and I'll pick right back up.",
                      error: true,
                      retryPrompt: trimmed,
                    }
                  : m
              )
            );
          }
        }
      }

      fetchSessions();
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return null;
      const errMsg =
        err instanceof Error && err.message && err.message !== "Connection interrupted"
          ? err.message
          : "I hit a brief connection bump. Tap Try again and I'll answer right away.";
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsgId
            ? {
                ...m,
                text: errMsg,
                error: true,
                retryPrompt: trimmed,
              }
            : m
        )
      );
    } finally {
      setLoading(false);
      setActivitySteps([]);
    }
    return completedText ? `${completedEmotion}:::${completedText}` : null;
  };

  const liveVoiceRef = useRef<ReturnType<typeof useLiveVoiceTutor> | null>(null);

  const handleVoiceUtterance = useCallback(
    async (spokenText: string, interruptedAfter?: string, sketchDataUrl?: string) => {
      const packed = await sendMessage(spokenText, {
        voiceMode,
        languageCode,
        interruptedAfter,
        imageDataUrlOverride: sketchDataUrl,
      });
      if (packed) {
        const sepIdx = packed.indexOf(":::");
        const emotion = sepIdx > 0 ? packed.slice(0, sepIdx) : "warm_teacher";
        const reply = sepIdx > 0 ? packed.slice(sepIdx + 3) : packed;
        liveVoiceRef.current?.speakResponse(reply, true, emotion);
      } else {
        liveVoiceRef.current?.setVoiceState("idle");
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [voiceMode, languageCode, sessionId, loading]
  );

  const liveVoice = useLiveVoiceTutor({
    languageCode,
    onFinalUtterance: handleVoiceUtterance,
    onError: (msg) => toast.error(msg),
  });
  liveVoiceRef.current = liveVoice;

  const openLiveVoiceStudio = () => {
    setLiveVoiceOpen(true);
    liveVoice.startListening();
  };

  const closeLiveVoiceStudio = () => {
    liveVoice.stopSession();
    setLiveVoiceOpen(false);
  };

  const latestAssistantMessage = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "assistant" && messages[i].text && !messages[i].error) {
        return messages[i];
      }
    }
    return null;
  }, [messages]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    toast.success("Copied to clipboard.");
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
    toast.success("Chat renamed.");
  };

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

  const filteredSessions = useMemo(() => {
    const q = sessionQuery.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter((s) => s.title.toLowerCase().includes(q));
  }, [sessions, sessionQuery]);

  const filteredStarters = useMemo(() => {
    if (activeSubject === "All") return STARTERS;
    return STARTERS.filter((s) => s.subject === activeSubject);
  }, [activeSubject]);

  const showWelcome = messages.length === 0 && !loading;

  return (
    <div className="relative flex-1 flex min-h-0 min-w-0 w-full max-w-full overflow-x-hidden bg-[#09090b]">
      {/* Persistent Collapsible Left Sidebar */}
      {sidebarOpen && (
        <>
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-20 bg-black/50 md:hidden"
            aria-hidden="true"
          />
          <aside
          aria-label="Recent conversations"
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
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-amber-400/12 hover:bg-amber-400/20 border border-amber-400/25 text-xs font-semibold text-amber-200 transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-amber-400" /> New chat
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Hide chat history"
              className="p-2 rounded-xl text-stone-400 hover:text-white hover:bg-white/[0.06] transition"
            >
              <PanelLeft className="w-4 h-4" />
            </button>
          </div>

          {sessions.length > 3 && (
            <div className="px-2.5 pt-2.5">
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.07] focus-within:border-amber-400/45">
                <Search className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                <input
                  type="text"
                  value={sessionQuery}
                  onChange={(e) => setSessionQuery(e.target.value)}
                  placeholder="Filter chats..."
                  aria-label="Filter recent chats"
                  className="flex-1 bg-transparent text-xs text-stone-200 placeholder:text-stone-500 focus-ring-none"
                />
                {sessionQuery && (
                  <button
                    type="button"
                    onClick={() => setSessionQuery("")}
                    aria-label="Clear chat filter"
                    className="text-stone-500 hover:text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            <p className="px-2.5 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-stone-500">
              Recent chats
            </p>
            {filteredSessions.length === 0 ? (
              <p className="text-xs text-stone-500 px-2.5 py-4">
                {sessionQuery ? "No matching chats." : "Your conversations appear here."}
              </p>
            ) : (
              filteredSessions.map((s) => (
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
                      className="flex-1 min-w-0 bg-black/50 border border-amber-400/40 rounded px-1.5 py-0.5 text-xs text-white focus-ring-none"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => selectSession(s.sessionId)}
                      className="flex-1 text-left min-w-0 cursor-pointer"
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
                    className="opacity-70 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 p-1 rounded text-stone-500 hover:text-amber-300 transition shrink-0"
                  >
                    <Pencil className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSession(s.sessionId, s.title)}
                    aria-label="Delete conversation"
                    className="opacity-70 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 p-1 rounded text-stone-500 hover:text-rose-400 transition shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </aside>
        </>
      )}

      {/* Center Flexible Chat Column */}
      <div
        className="relative flex-1 flex flex-col min-w-0 max-w-full overflow-x-hidden min-h-0"
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingFile(true);
        }}
        onDragLeave={() => setIsDraggingFile(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDraggingFile(false);
          const file = e.dataTransfer.files?.[0];
          if (file) loadImageFile(file);
        }}
      >
        {isDraggingFile && (
          <div className="absolute inset-3 z-40 rounded-2xl border-2 border-dashed border-amber-400/70 bg-[#09090b]/90 backdrop-blur-xs flex flex-col items-center justify-center gap-2 pointer-events-none">
            <ImagePlus className="w-8 h-8 text-amber-400" />
            <p className="text-sm font-semibold text-amber-200">Drop your homework photo here</p>
          </div>
        )}

        {!sidebarOpen && (
          <div className="px-4 py-2 border-b border-white/[0.06] flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                fetchSessions();
                setSidebarOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-stone-400 hover:text-white hover:bg-white/[0.06] transition cursor-pointer"
            >
              <PanelLeft className="w-3.5 h-3.5" /> Chats ({sessions.length})
            </button>
            <button
              type="button"
              onClick={startNewChat}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-stone-300 hover:text-white hover:bg-white/[0.06] transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> New chat
            </button>
          </div>
        )}

        {/* Chat Stream */}
        <div
          ref={scrollRef}
          aria-live="polite"
          className={`flex-1 overflow-y-auto overflow-x-hidden ${compact ? "px-3.5 py-4" : "px-3.5 sm:px-5 md:px-10 py-6 md:py-8"}`}
        >
          <div className={`${compact ? "" : "max-w-3xl mx-auto"} min-w-0 max-w-full space-y-6`}>
            {/* Warm Student Welcome Canvas */}
            {showWelcome && (
              <div className="space-y-5 py-2 md:py-4 animate-fade-up">
                {/* Cross-Session Persistent Student Memory Greeting */}
                {memoryBanner && (memoryBanner.warmUpPrompt || memoryBanner.dueReviewCount > 0) && (
                  <div className="rounded-2xl bg-amber-400/[0.07] border border-amber-400/25 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <p className="text-xs sm:text-sm text-amber-100 leading-relaxed">
                      {memoryBanner.greeting}
                    </p>
                    <div className="flex items-center gap-2 shrink-0">
                      {memoryBanner.warmUpPrompt && (
                        <button
                          type="button"
                          onClick={() => void sendMessage(memoryBanner.warmUpPrompt!)}
                          className="px-3 py-1.5 rounded-full bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs font-semibold transition cursor-pointer"
                        >
                          60s Warm-Up
                        </button>
                      )}
                      {memoryBanner.dueReviewCount > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            onNavigate?.();
                            router.push("/sky");
                          }}
                          className="px-3 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-stone-200 text-xs font-medium transition cursor-pointer"
                        >
                          Review ({memoryBanner.dueReviewCount})
                        </button>
                      )}
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/12 border border-amber-400/25 text-[11px] font-semibold text-amber-300">
                    <Sparkles className="w-3 h-3" /> Personal STEM &amp; AI Tutor
                  </span>
                  <h1 className="font-serif text-3xl sm:text-4xl text-white leading-tight">
                    What are we exploring today?
                  </h1>
                  <p className="text-sm text-stone-400 max-w-xl leading-relaxed">
                    Ask any Physics, Chemistry, Biology, Math, or AI question—or drop a homework
                    photo—and we&apos;ll build live simulations and real intuition together.
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={openLiveVoiceStudio}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs font-semibold shadow-[0_8px_24px_rgba(251,191,36,0.28)] transition active:scale-[0.98] cursor-pointer"
                    >
                      <Headphones className="w-4 h-4" />
                      <span>Talk Live</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setLectureOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-stone-200 text-xs font-medium transition cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 text-amber-300" />
                      <span>Lecture Notes</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPronunciationOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-stone-200 text-xs font-medium transition cursor-pointer"
                    >
                      <AudioLines className="w-3.5 h-3.5 text-amber-300" />
                      <span>Pronunciation Coach</span>
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[11px] text-stone-500 mr-1">Level:</span>
                    {["Class 9–10", "Class 11–12", "College", "Curious Mind"].map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => handleGradeChange(g)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition cursor-pointer ${
                          studentGrade === g
                            ? "bg-amber-400/15 text-amber-200 border-amber-400/35"
                            : "bg-transparent text-stone-400 border-white/[0.08] hover:text-stone-200"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Subject Filter Pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {SUBJECT_TABS.map((subj) => (
                    <button
                      key={subj}
                      type="button"
                      onClick={() => setActiveSubject(subj)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                        activeSubject === subj
                          ? "bg-amber-400 text-stone-950 font-semibold"
                          : "bg-white/[0.05] text-stone-400 hover:text-white hover:bg-white/[0.09] border border-white/[0.07]"
                      }`}
                    >
                      {subj}
                    </button>
                  ))}
                </div>

                {/* Starter Cards */}
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {filteredStarters.map((s) => (
                    <button
                      key={s.title}
                      type="button"
                      onClick={() => sendMessage(s.prompt)}
                      className="group p-4 rounded-2xl bg-[#121216] hover:bg-[#17171d] border border-white/[0.08] hover:border-amber-400/40 text-left transition cursor-pointer space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-400/90">
                          {s.subject}
                        </span>
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-white/[0.05] text-stone-400 group-hover:text-amber-200 transition">
                          {s.tag}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-white group-hover:text-amber-200 transition">
                        {s.title}
                      </p>
                      <p className="text-xs text-stone-400 line-clamp-2 leading-relaxed">
                        {s.prompt}
                      </p>
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="p-4 rounded-2xl bg-amber-400/[0.06] hover:bg-amber-400/[0.11] border border-dashed border-amber-400/35 text-left transition cursor-pointer flex items-center gap-3.5 sm:col-span-2"
                  >
                    <div className="w-10 h-10 rounded-xl bg-amber-400/15 text-amber-300 flex items-center justify-center shrink-0">
                      <Camera className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        Stuck on a homework question? Upload a photo
                      </p>
                      <p className="text-xs text-stone-400">
                        Snap or paste any equation, diagram, or textbook problem for step-by-step hints.
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {/* Message List */}
            {messages.map((msg, idx) => {
              const isLast = idx === messages.length - 1;
              const isStreamingEmpty = msg.role === "assistant" && msg.text === "" && loading;
              if (isStreamingEmpty) return null;

              if (msg.role === "user") {
                return (
                  <div key={msg.id} className="group flex flex-col items-end gap-1 animate-fade-up">
                    <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[#1b1a18] border border-white/[0.09] px-4 py-3 text-[14.5px] text-stone-100 leading-relaxed">
                      {msg.imageDataUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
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
                      className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 inline-flex items-center gap-1 text-[11px] text-stone-500 hover:text-amber-300 transition px-1"
                    >
                      <Pencil className="w-3 h-3" /> Edit &amp; resend
                    </button>
                  </div>
                );
              }

              // Assistant Error Bubble with Prominent Inline Retry
              if (msg.error) {
                const promptToRetry = msg.retryPrompt || lastUserPrompt;
                return (
                  <div
                    key={msg.id}
                    role="alert"
                    className="rounded-2xl bg-rose-950/30 border border-rose-400/30 p-4 space-y-3 animate-fade-up"
                  >
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <p className="text-sm text-rose-100 leading-relaxed">{msg.text}</p>
                    </div>
                    {promptToRetry && !loading && (
                      <div className="flex items-center gap-2 pl-6">
                        <button
                          type="button"
                          onClick={() =>
                            sendMessage(promptToRetry, { replaceAssistantId: msg.id })
                          }
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs font-bold transition cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" /> Try again
                        </button>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <div key={msg.id} className="space-y-3 animate-fade-up">
                  <div>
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
                          className="inline-flex items-center gap-1 text-[11px] text-stone-500 hover:text-stone-200 transition cursor-pointer"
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
                          className={`inline-flex items-center gap-1 text-[11px] transition cursor-pointer ${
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
                            onClick={() =>
                              sendMessage(lastUserPrompt, { replaceAssistantId: msg.id })
                            }
                            className="inline-flex items-center gap-1 text-[11px] text-stone-500 hover:text-amber-300 transition cursor-pointer"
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
                          className="px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.09] hover:border-amber-400/40 text-xs text-stone-300 hover:text-white transition cursor-pointer"
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Live Agent Activity Stepper */}
            {loading && (
              <div className="rounded-2xl bg-[#121217] border border-amber-400/20 p-4 space-y-3 animate-fade-up">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-300">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-400" />
                    </span>
                    Ecoli is working on your answer
                  </div>
                  <span className="text-[11px] font-mono text-stone-500">{elapsedSec}s</span>
                </div>

                <div className="space-y-1.5">
                  {activitySteps.map((step, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs">
                      {step.done ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin shrink-0" />
                      )}
                      <span className={step.done ? "text-stone-400" : "text-stone-100 font-medium"}>
                        {step.label}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5 pt-1">
                  <div className="h-2 w-3/4 rounded-full bg-white/[0.06] animate-pulse" />
                  <div className="h-2 w-1/2 rounded-full bg-white/[0.04] animate-pulse" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Floating Editorial Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="px-2.5 sm:px-4 pb-3 sm:pb-4 pt-2 w-full max-w-full min-w-0 bg-gradient-to-t from-[#09090b] via-[#09090b] to-transparent shrink-0"
        >
          <div className={`${compact ? "" : "max-w-3xl mx-auto"} w-full max-w-full min-w-0 space-y-2`}>
            {listening && (
              <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-rose-500/15 border border-rose-400/35 text-xs text-rose-200 animate-fade-up">
                <span className="flex items-center gap-0.5 h-3.5">
                  <span className="w-0.5 h-full bg-rose-400 rounded-full animate-voice-bar" />
                  <span className="w-0.5 h-full bg-rose-400 rounded-full animate-voice-bar [animation-delay:0.15s]" />
                  <span className="w-0.5 h-full bg-rose-400 rounded-full animate-voice-bar [animation-delay:0.3s]" />
                  <span className="w-0.5 h-full bg-rose-400 rounded-full animate-voice-bar [animation-delay:0.45s]" />
                </span>
                <span>Listening… speak your question</span>
                <button
                  type="button"
                  onClick={toggleVoiceInput}
                  className="text-[11px] font-semibold text-rose-300 hover:text-white underline"
                >
                  Done
                </button>
              </div>
            )}

            {/* Spoken / Typed Math -> Live KaTeX Preview */}
            {spokenToLatex(input) && (
              <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-amber-400/10 border border-amber-400/25 text-xs text-amber-200 max-w-full overflow-x-auto">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-300 shrink-0">
                  Live Math
                </span>
                <MathText latex={spokenToLatex(input)!} />
              </div>
            )}

            {imageDataUrl && (
              <div className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white/[0.05] border border-white/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imageDataUrl} alt="Attachment preview" className="w-8 h-8 rounded object-cover" />
                <span className="text-xs text-stone-300">Homework photo attached</span>
                <button
                  type="button"
                  onClick={() => setImageDataUrl(null)}
                  aria-label="Remove attached image"
                  className="text-stone-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="flex items-end gap-1.5 rounded-2xl bg-[#141418] border border-white/[0.11] focus-within:border-amber-400/60 focus-within:ring-2 focus-within:ring-amber-400/20 px-3 py-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.45)] transition">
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
                className="w-8 h-8 rounded-xl text-stone-400 hover:text-white hover:bg-white/[0.06] flex items-center justify-center shrink-0 transition cursor-pointer"
              >
                <ImagePlus className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={toggleVoiceInput}
                title={listening ? "Stop voice input" : "Speak your question"}
                aria-label={listening ? "Stop voice input" : "Speak your question"}
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition cursor-pointer ${
                  listening
                    ? "bg-rose-500/20 text-rose-300"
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
                  onPaste={(e) => {
                    const item = Array.from(e.clipboardData.items).find((it) =>
                      it.type.startsWith("image/")
                    );
                    const file = item?.getAsFile();
                    if (file) {
                      e.preventDefault();
                      loadImageFile(file);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage(input);
                    }
                  }}
                  placeholder="Ask in any language, paste a photo, or request a 3D lab..."
                  aria-label="Message AI Tutor"
                  dir="auto"
                  className="flex-1 min-w-0 bg-transparent text-sm text-white placeholder:text-stone-500 resize-none focus-ring-none py-1 px-1 max-h-36 leading-relaxed"
                />

              <button
                type="button"
                onClick={openLiveVoiceStudio}
                title="Open Live Voice Tutor"
                aria-label="Open Live Voice Tutor"
                className="h-8 px-2.5 rounded-xl bg-amber-400/12 hover:bg-amber-400/20 border border-amber-400/30 text-amber-300 text-[11px] font-semibold inline-flex items-center gap-1.5 shrink-0 transition cursor-pointer"
              >
                <Headphones className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Live</span>
              </button>

              {loading ? (
                <button
                  type="button"
                  onClick={stopGenerating}
                  aria-label="Stop generating"
                  className="w-9 h-9 rounded-xl bg-stone-200 hover:bg-white text-stone-950 flex items-center justify-center shrink-0 transition cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim() && !imageDataUrl}
                  aria-label="Send message"
                  className="w-9 h-9 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 flex items-center justify-center shrink-0 disabled:opacity-35 transition cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </form>
      </div>

      {/* Expanded Artifact Canvas */}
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
              aria-label="Close expanded view"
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

      <LiveVoiceOverlay
        open={liveVoiceOpen}
        onClose={closeLiveVoiceStudio}
        languageCode={languageCode}
        onLanguageChange={handleLanguageChange}
        voiceMode={voiceMode}
        onVoiceModeChange={setVoiceMode}
        voiceState={liveVoice.voiceState}
        audioLevel={liveVoice.audioLevel}
        liveTranscript={liveVoice.liveTranscript}
        spokenSentences={liveVoice.spokenSentences}
        activeSentenceIndex={liveVoice.activeSentenceIndex}
        muted={liveVoice.muted}
        engineInfo={liveVoice.engineInfo}
        statusLabel={
          activitySteps[activitySteps.length - 1]?.label || "Thinking…"
        }
        latestAssistantMessage={latestAssistantMessage}
        onStartListening={liveVoice.startListening}
        onStopSpeaking={() => liveVoice.stopSpeaking(true)}
        onToggleMute={liveVoice.toggleMute}
        onReplayLast={() => {
          if (latestAssistantMessage?.text) {
            liveVoice.speakResponse(latestAssistantMessage.text, false);
          }
        }}
        onSubmitPrompt={(prompt, sketchDataUrl) => {
          liveVoice.setLiveTranscript(prompt);
          liveVoice.setVoiceState("thinking");
          void handleVoiceUtterance(prompt, undefined, sketchDataUrl);
        }}
      />

      <LectureNoteTakerModal
        open={lectureOpen}
        onClose={() => setLectureOpen(false)}
        languageCode={languageCode}
        onGenerateStudyPack={(prompt) => void sendMessage(prompt)}
      />

      <PronunciationCoachModal
        open={pronunciationOpen}
        onClose={() => setPronunciationOpen(false)}
      />
    </div>
  );
}
