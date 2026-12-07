"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { getSpeechLanguage } from "@/lib/languages";
import { splitSpokenSentences } from "@/lib/spokenMath";

export type VoiceTutorState =
  | "idle"
  | "listening"
  | "transcribing"
  | "thinking"
  | "speaking"
  | "error";

export interface SpeechEngineInfo {
  engine: "indic-conformer" | "whisper-api" | "browser-live";
  ttsEngine?: "indic-parler-tts" | "edge-neural-tts" | "browser-tts";
  model: string;
  languages: number;
}

interface UseLiveVoiceTutorOptions {
  languageCode: string;
  onFinalUtterance: (text: string, interruptedAfter?: string) => Promise<void> | void;
  onError?: (msg: string) => void;
}

export function useLiveVoiceTutor({
  languageCode,
  onFinalUtterance,
  onError,
}: UseLiveVoiceTutorOptions) {
  const [voiceState, setVoiceState] = useState<VoiceTutorState>("idle");
  const [audioLevel, setAudioLevel] = useState(0);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [muted, setMuted] = useState(false);
  const [spokenSentences, setSpokenSentences] = useState<string[]>([]);
  const [activeSentenceIndex, setActiveSentenceIndex] = useState<number>(-1);
  const [engineInfo, setEngineInfo] = useState<SpeechEngineInfo>({
    engine: "browser-live",
    model: "Web Speech + Acoustic VAD",
    languages: 23,
  });
  const neuralAudioRef = useRef<HTMLAudioElement | null>(null);
  const neuralTtsDisabledRef = useRef(false);

  const stateRef = useRef<VoiceTutorState>("idle");
  const mutedRef = useRef(false);
  const langRef = useRef(languageCode);
  const onFinalRef = useRef(onFinalUtterance);
  const onErrorRef = useRef(onError);

  // Audio / VAD refs
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);

  // ASR refs
  const speechRecRef = useRef<{ stop?: () => void; abort?: () => void } | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const speechActiveRef = useRef(false);
  const silenceStartRef = useRef<number>(0);
  const bargeInStartRef = useRef<number>(0);

  // Barge-in context reconciliation refs
  const spokenSentencesRef = useRef<string[]>([]);
  const spokenIndexRef = useRef<number>(0);
  const interruptedPrefixRef = useRef<string | undefined>(undefined);
  const ttsCancelledRef = useRef(false);

  useEffect(() => {
    stateRef.current = voiceState;
  }, [voiceState]);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    langRef.current = languageCode;
  }, [languageCode]);

  useEffect(() => {
    onFinalRef.current = onFinalUtterance;
  }, [onFinalUtterance]);

  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  // Discover active ASR engine from backend
  useEffect(() => {
    let cancelled = false;
    fetch("/api/speech/health")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data?.engine) {
          setEngineInfo({
            engine: data.engine,
            ttsEngine: data.ttsEngine || "edge-neural-tts",
            model: data.model || "Live Voice",
            languages: data.languages || 23,
          });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const stopSpeaking = useCallback((recordInterruption = false) => {
    ttsCancelledRef.current = true;
    if (neuralAudioRef.current) {
      try {
        neuralAudioRef.current.pause();
        neuralAudioRef.current.currentTime = 0;
      } catch {
        // ignore
      }
      neuralAudioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setActiveSentenceIndex(-1);
    if (recordInterruption && spokenSentencesRef.current.length > 0) {
      const heard = spokenSentencesRef.current
        .slice(0, Math.max(1, spokenIndexRef.current + 1))
        .join(" ")
        .trim();
      if (heard) {
        interruptedPrefixRef.current = heard.slice(0, 360);
      }
    }
  }, []);

  const stopBrowserRecognition = useCallback(() => {
    try {
      speechRecRef.current?.abort?.();
    } catch {
      // ignore
    }
    speechRecRef.current = null;
  }, []);

  const teardownAudio = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      try {
        recorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    recorderRef.current = null;
    chunksRef.current = [];

    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setAudioLevel(0);
  }, []);

  const startBrowserRecognition = useCallback(() => {
    if (typeof window === "undefined") return;
    type SpeechRecCtor = new () => {
      lang: string;
      interimResults: boolean;
      continuous: boolean;
      onresult:
        | ((ev: {
            results: ArrayLike<{ isFinal?: boolean; 0: { transcript: string } }>;
          }) => void)
        | null;
      onerror: ((ev: { error?: string }) => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
      abort: () => void;
    };
    const w = window as unknown as {
      SpeechRecognition?: SpeechRecCtor;
      webkitSpeechRecognition?: SpeechRecCtor;
    };
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) {
      setVoiceState("error");
      onErrorRef.current?.(
        "Voice recognition isn't supported in this browser. Try Chrome or Edge, or type below."
      );
      return;
    }

    stopBrowserRecognition();
    const rec = new Rec();
    const langMeta = getSpeechLanguage(langRef.current);
    rec.lang = langMeta.bcp47;
    rec.interimResults = true;
    rec.continuous = false;

    let finalText = "";
    rec.onresult = (ev) => {
      let finals = "";
      let interims = "";
      for (let i = 0; i < ev.results.length; i++) {
        const seg = ev.results[i][0]?.transcript || "";
        if (ev.results[i].isFinal) finals += seg;
        else interims += seg;
      }
      finalText = finals.trim();
      setLiveTranscript((finals + interims).trim());
    };

    rec.onerror = (ev) => {
      if (ev.error === "aborted" || ev.error === "no-speech") return;
      if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
        setVoiceState("error");
        onErrorRef.current?.("Microphone permission blocked. Allow mic access in your browser bar.");
      }
    };

    rec.onend = () => {
      speechRecRef.current = null;
      if (finalText && stateRef.current === "listening") {
        const spoken = finalText;
        const interrupted = interruptedPrefixRef.current;
        interruptedPrefixRef.current = undefined;
        setLiveTranscript(spoken);
        setVoiceState("thinking");
        Promise.resolve(onFinalRef.current(spoken, interrupted)).catch(() => {});
      } else if (stateRef.current === "listening" && !mutedRef.current) {
        // Keep listening naturally until student speaks
        window.setTimeout(() => {
          if (stateRef.current === "listening" && !mutedRef.current) {
            startBrowserRecognition();
          }
        }, 220);
      }
    };

    speechRecRef.current = rec;
    try {
      rec.start();
    } catch {
      // ignore start race
    }
  }, [stopBrowserRecognition]);

  const flushServerRecording = useCallback(async () => {
    const rec = recorderRef.current;
    if (!rec || rec.state === "inactive") return;

    const blob = await new Promise<Blob>((resolve) => {
      rec.onstop = () => {
        const out = new Blob(chunksRef.current, { type: rec.mimeType || "audio/webm" });
        chunksRef.current = [];
        resolve(out);
      };
      rec.stop();
    });

    if (blob.size < 1200) {
      if (stateRef.current === "listening" && !mutedRef.current) {
        try {
          rec.start(250);
        } catch {
          // ignore
        }
      }
      return;
    }

    setVoiceState("transcribing");
    setLiveTranscript("Transcribing speech…");

    try {
      const form = new FormData();
      form.append("audio", blob, "utterance.webm");
      form.append("lang", langRef.current);
      form.append("decoding", "rnnt");

      const res = await fetch("/api/speech/transcribe", { method: "POST", body: form });
      const data = await res.json();
      if (data?.text) {
        const interrupted = interruptedPrefixRef.current;
        interruptedPrefixRef.current = undefined;
        setLiveTranscript(data.text);
        setVoiceState("thinking");
        await onFinalRef.current(data.text, interrupted);
      } else {
        setLiveTranscript("");
        setVoiceState("listening");
        if (!mutedRef.current && recorderRef.current?.state === "inactive") {
          recorderRef.current.start(250);
        }
      }
    } catch {
      setLiveTranscript("");
      setVoiceState("listening");
    }
  }, []);

  const startListening = useCallback(async () => {
    stopSpeaking(false);
    setLiveTranscript("");
    setVoiceState("listening");
    speechActiveRef.current = false;
    silenceStartRef.current = 0;

    // Request mic stream for real-time Acoustic VAD & orb energy + optional server ASR
    try {
      if (!streamRef.current && typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
        streamRef.current = stream;

        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.72;
        src.connect(analyser);
        audioCtxRef.current = ctx;
        analyserRef.current = analyser;

        // If external IndicConformer/Whisper server is online, attach MediaRecorder
        if (engineInfo.engine !== "browser-live" && typeof MediaRecorder !== "undefined") {
          const recorder = new MediaRecorder(stream);
          recorder.ondataavailable = (ev) => {
            if (ev.data.size > 0) chunksRef.current.push(ev.data);
          };
          recorderRef.current = recorder;
        }

        // 60fps Acoustic VAD + 3-Signal Barge-In loop
        const buf = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          if (!analyserRef.current) return;
          analyserRef.current.getByteTimeDomainData(buf);
          let sumSq = 0;
          for (let i = 0; i < buf.length; i++) {
            const norm = (buf[i] - 128) / 128;
            sumSq += norm * norm;
          }
          const rms = Math.sqrt(sumSq / buf.length);
          const scaled = mutedRef.current ? 0 : Math.min(1, rms * 4.5);
          setAudioLevel(scaled);

          const now = performance.now();

          // 3-Signal Barge-In: if tutor is speaking and student speaks strongly for >240ms
          if (stateRef.current === "speaking" && !mutedRef.current) {
            if (rms > 0.068) {
              if (bargeInStartRef.current === 0) bargeInStartRef.current = now;
              else if (now - bargeInStartRef.current > 240) {
                bargeInStartRef.current = 0;
                stopSpeaking(true);
                setVoiceState("listening");
                if (engineInfo.engine === "browser-live") {
                  startBrowserRecognition();
                } else if (recorderRef.current?.state === "inactive") {
                  chunksRef.current = [];
                  recorderRef.current.start(250);
                }
              }
            } else {
              bargeInStartRef.current = 0;
            }
          }

          // Server ASR acoustic End-of-Utterance (1.4s student think-time window)
          if (
            engineInfo.engine !== "browser-live" &&
            stateRef.current === "listening" &&
            !mutedRef.current
          ) {
            if (rms > 0.032) {
              speechActiveRef.current = true;
              silenceStartRef.current = 0;
            } else if (speechActiveRef.current) {
              if (silenceStartRef.current === 0) silenceStartRef.current = now;
              else if (now - silenceStartRef.current > 1400) {
                speechActiveRef.current = false;
                silenceStartRef.current = 0;
                flushServerRecording();
              }
            }
          }

          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      }
    } catch {
      // If getUserMedia is unavailable or denied, still allow Web Speech or text fallback
    }

    if (engineInfo.engine === "browser-live") {
      startBrowserRecognition();
    } else if (recorderRef.current && recorderRef.current.state === "inactive") {
      chunksRef.current = [];
      recorderRef.current.start(250);
    }
  }, [engineInfo.engine, flushServerRecording, startBrowserRecognition, stopSpeaking]);

  // Auto-restart active browser recognition immediately when the student switches languages
  useEffect(() => {
    if (
      stateRef.current === "listening" &&
      !mutedRef.current &&
      engineInfo.engine === "browser-live"
    ) {
      stopBrowserRecognition();
      const t = window.setTimeout(() => {
        if (stateRef.current === "listening" && !mutedRef.current) {
          startBrowserRecognition();
        }
      }, 120);
      return () => window.clearTimeout(t);
    }
  }, [languageCode, engineInfo.engine, startBrowserRecognition, stopBrowserRecognition]);

  const speakResponse = useCallback(
    (rawText: string, resumeListeningAfter = true, emotion = "warm_teacher") => {
      stopBrowserRecognition();
      stopSpeaking(false);

      const sentences = splitSpokenSentences(rawText);
      spokenSentencesRef.current = sentences;
      spokenIndexRef.current = 0;
      setSpokenSentences(sentences);
      setActiveSentenceIndex(sentences.length > 0 ? 0 : -1);
      ttsCancelledRef.current = false;

      if (sentences.length === 0) {
        if (resumeListeningAfter && !mutedRef.current) {
          startListening();
        } else {
          setVoiceState("idle");
        }
        return;
      }

      setVoiceState("speaking");
      const langMeta = getSpeechLanguage(langRef.current);

      const finishPlayback = () => {
        setActiveSentenceIndex(-1);
        if (resumeListeningAfter && !mutedRef.current) {
          startListening();
        } else {
          setVoiceState("idle");
        }
      };

      const speakWithBrowser = (startIdx: number) => {
        if (typeof window === "undefined" || !("speechSynthesis" in window)) {
          finishPlayback();
          return;
        }
        const voices = window.speechSynthesis.getVoices();
        const matchedVoice =
          voices.find((v) => v.lang.toLowerCase() === langMeta.bcp47.toLowerCase()) ||
          voices.find((v) =>
            v.lang.toLowerCase().startsWith(langMeta.code.toLowerCase())
          ) ||
          voices.find((v) => v.lang.toLowerCase().startsWith("en"));

        const speakNext = (idx: number) => {
          if (ttsCancelledRef.current) return;
          if (idx >= sentences.length) {
            finishPlayback();
            return;
          }
          spokenIndexRef.current = idx;
          setActiveSentenceIndex(idx);
          const utter = new SpeechSynthesisUtterance(sentences[idx]);
          utter.lang = matchedVoice?.lang || langMeta.bcp47;
          if (matchedVoice) utter.voice = matchedVoice;
          utter.rate = emotion === "reassuring_slow" ? 0.9 : 1.0;
          utter.pitch = 1.0;
          utter.onend = () => speakNext(idx + 1);
          utter.onerror = () => speakNext(idx + 1);
          window.speechSynthesis.speak(utter);
        };
        speakNext(startIdx);
      };

      // Parallel sentence-prefetching neural TTS (Edge Neural TTS / Indic Parler-TTS)
      if (!neuralTtsDisabledRef.current) {
        const fetchSentenceAudio = async (sentence: string): Promise<Blob | null> => {
          try {
            const res = await fetch("/api/speech/tts", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                text: sentence,
                lang: langMeta.code,
                emotion,
              }),
            });
            const ctype = res.headers.get("content-type") || "";
            if (!res.ok || !ctype.startsWith("audio/")) return null;
            return await res.blob();
          } catch {
            return null;
          }
        };

        const prefetched = new Map<number, Promise<Blob | null>>();
        prefetched.set(0, fetchSentenceAudio(sentences[0]));

        const speakNeuralNext = async (idx: number) => {
          if (ttsCancelledRef.current) return;
          if (idx >= sentences.length) {
            finishPlayback();
            return;
          }
          // Prefetch next sentence in parallel while current sentence plays!
          if (idx + 1 < sentences.length && !prefetched.has(idx + 1)) {
            prefetched.set(idx + 1, fetchSentenceAudio(sentences[idx + 1]));
          }

          spokenIndexRef.current = idx;
          setActiveSentenceIndex(idx);
          const blob = await (prefetched.get(idx) || fetchSentenceAudio(sentences[idx]));
          if (ttsCancelledRef.current) return;

          if (!blob) {
            neuralTtsDisabledRef.current = true;
            speakWithBrowser(idx);
            return;
          }

          const url = URL.createObjectURL(blob);
          const audio = new Audio(url);
          neuralAudioRef.current = audio;
          audio.onended = () => {
            URL.revokeObjectURL(url);
            void speakNeuralNext(idx + 1);
          };
          audio.onerror = () => {
            URL.revokeObjectURL(url);
            speakWithBrowser(idx);
          };
          try {
            await audio.play();
          } catch {
            URL.revokeObjectURL(url);
            speakWithBrowser(idx);
          }
        };
        void speakNeuralNext(0);
      } else {
        speakWithBrowser(0);
      }
    },
    [startListening, stopBrowserRecognition, stopSpeaking]
  );

  const stopSession = useCallback(() => {
    stopSpeaking(false);
    stopBrowserRecognition();
    teardownAudio();
    setLiveTranscript("");
    setVoiceState("idle");
  }, [stopBrowserRecognition, stopSpeaking, teardownAudio]);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      if (next) {
        stopBrowserRecognition();
      } else if (stateRef.current === "listening" && engineInfo.engine === "browser-live") {
        startBrowserRecognition();
      }
      return next;
    });
  }, [engineInfo.engine, startBrowserRecognition, stopBrowserRecognition]);

  useEffect(() => {
    return () => {
      stopSpeaking(false);
      stopBrowserRecognition();
      teardownAudio();
    };
  }, [stopBrowserRecognition, stopSpeaking, teardownAudio]);

  return {
    voiceState,
    setVoiceState,
    audioLevel,
    liveTranscript,
    setLiveTranscript,
    spokenSentences,
    activeSentenceIndex,
    muted,
    toggleMute,
    engineInfo,
    startListening,
    speakResponse,
    stopSpeaking,
    stopSession,
  };
}
