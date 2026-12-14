import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { SPEECH_LANGUAGES } from "@/lib/languages";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in required", code: "AUTH_REQUIRED" }, { status: 401 });
  }

  const indicUrl = process.env.INDIC_VOICE_URL?.trim() || process.env.INDIC_ASR_URL?.trim();
  const whisperUrl = process.env.WHISPER_ASR_URL?.trim();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const defaultTtsEngine = geminiKey ? "gemini-tts" : "edge-neural-tts";

  if (indicUrl) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 1800);
      const res = await fetch(`${indicUrl.replace(/\/+$/, "")}/health`, {
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        return NextResponse.json({
          engine: "indic-conformer",
          model: data.asr_model || data.model || "ai4bharat/indic-conformer-600m-multilingual",
          ttsEngine: data.tts_loaded ? "indic-parler-tts" : "edge-neural-tts",
          languages: SPEECH_LANGUAGES.length,
          ready: true,
        });
      }
    } catch {
      // fall through
    }
  }

  if (whisperUrl) {
    return NextResponse.json({
      engine: "whisper-api",
      model: process.env.WHISPER_ASR_MODEL || "whisper-large-v3",
      ttsEngine: defaultTtsEngine,
      languages: SPEECH_LANGUAGES.length,
      ready: true,
    });
  }

  if (geminiKey) {
    return NextResponse.json({
      engine: "gemini-asr",
      model: process.env.GEMINI_ASR_MODEL || "gemini-3.8-flash",
      ttsEngine: "gemini-tts",
      languages: SPEECH_LANGUAGES.length,
      ready: true,
    });
  }

  return NextResponse.json({
    engine: "browser-live",
    model: "Web Speech + Acoustic VAD",
    ttsEngine: defaultTtsEngine,
    languages: SPEECH_LANGUAGES.length,
    ready: true,
  });
}
