import { NextResponse } from "next/server";
import { getCurrentUser, checkRateLimit } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to use voice recognition.", code: "AUTH_REQUIRED" },
      { status: 401 }
    );
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!checkRateLimit(`asr:${user.id}:${ip}`, 40, 60_000)) {
    return NextResponse.json(
      { error: "Too many voice requests. Please pause a moment." },
      { status: 429 }
    );
  }

  const indicUrl = process.env.INDIC_VOICE_URL?.trim() || process.env.INDIC_ASR_URL?.trim();
  const whisperUrl = process.env.WHISPER_ASR_URL?.trim();

  if (!indicUrl && !whisperUrl) {
    return NextResponse.json({
      fallback: "browser",
      engine: "browser-live",
      text: "",
    });
  }

  try {
    const formData = await req.formData();
    const audio = formData.get("audio");
    const lang = String(formData.get("lang") || "en").slice(0, 12);
    const decoding = formData.get("decoding") === "ctc" ? "ctc" : "rnnt";

    if (!(audio instanceof Blob) || audio.size === 0) {
      return NextResponse.json({ error: "Audio clip is empty." }, { status: 400 });
    }
    if (audio.size > 15 * 1024 * 1024) {
      return NextResponse.json({ error: "Audio clip exceeds 15MB limit." }, { status: 413 });
    }

    const startedAt = Date.now();

    if (indicUrl) {
      const upstream = new FormData();
      upstream.append("file", audio, "utterance.webm");
      upstream.append("lang", lang);
      upstream.append("decoding", decoding);

      const res = await fetch(`${indicUrl.replace(/\/+$/, "")}/transcribe`, {
        method: "POST",
        body: upstream,
        signal: req.signal,
      });

      if (!res.ok) {
        return NextResponse.json(
          { error: "Indic ASR service returned an error.", fallback: "browser" },
          { status: 502 }
        );
      }
      const data = await res.json();
      return NextResponse.json({
        text: String(data.text || "").trim(),
        language: lang,
        engine: "indic-conformer",
        model: data.model || "ai4bharat/indic-conformer-600m-multilingual",
        latencyMs: Date.now() - startedAt,
      });
    }

    // OpenAI-compatible Whisper endpoint fallback
    const upstream = new FormData();
    upstream.append("file", audio, "utterance.webm");
    upstream.append("model", process.env.WHISPER_ASR_MODEL || "whisper-1");
    if (lang) upstream.append("language", lang);

    const headers: Record<string, string> = {};
    if (process.env.WHISPER_ASR_API_KEY) {
      headers.Authorization = `Bearer ${process.env.WHISPER_ASR_API_KEY}`;
    }

    const res = await fetch(whisperUrl!, {
      method: "POST",
      headers,
      body: upstream,
      signal: req.signal,
    });
    if (!res.ok) {
      return NextResponse.json(
        { error: "Speech service unavailable.", fallback: "browser" },
        { status: 502 }
      );
    }
    const data = await res.json();
    return NextResponse.json({
      text: String(data.text || "").trim(),
      language: lang,
      engine: "whisper-api",
      latencyMs: Date.now() - startedAt,
    });
  } catch (err) {
    console.error("ASR transcribe error:", err);
    return NextResponse.json(
      { error: "Could not transcribe audio.", fallback: "browser" },
      { status: 500 }
    );
  }
}
