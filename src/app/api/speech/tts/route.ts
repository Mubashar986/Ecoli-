import { NextResponse } from "next/server";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { getCurrentUser, checkRateLimit } from "@/lib/auth";
import { toSpokenStemText } from "@/lib/spokenMath";
import { getSpeechLanguage, detectLanguageFromText } from "@/lib/languages";

export const runtime = "nodejs";

type TutorEmotion = "warm_teacher" | "reassuring_slow" | "celebratory" | "examiner_calm";

function buildParlerCaption(speaker: string, emotion: TutorEmotion): string {
  switch (emotion) {
    case "reassuring_slow":
      return `${speaker} speaks slowly in a warm, patient, reassuring tone with moderate pitch. The recording is very clear audio with no background noise.`;
    case "celebratory":
      return `${speaker} speaks cheerfully in an expressive, encouraging, energetic tone at a natural pace. The recording is very clear audio with no background noise.`;
    case "examiner_calm":
      return `${speaker} speaks clearly at a steady, calm, articulated pace in a neutral supportive tone. The recording is very clear audio with no background noise.`;
    default:
      return `${speaker} speaks warmly and clearly at a natural conversational pace with subtle expressiveness. The recording is very clear audio with no background noise.`;
  }
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in required for voice playback.", code: "AUTH_REQUIRED" },
      { status: 401 }
    );
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!checkRateLimit(`tts:${user.id}:${ip}`, 80, 60_000)) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const rawText = String(body.text || "").trim();
    const requestedLang = String(body.lang || "auto").slice(0, 12).toLowerCase();
    const emotion: TutorEmotion =
      body.emotion === "reassuring_slow" ||
      body.emotion === "celebratory" ||
      body.emotion === "examiner_calm"
        ? body.emotion
        : "warm_teacher";

    const spoken = toSpokenStemText(rawText).slice(0, 1200);
    if (!spoken) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }
    const detected = detectLanguageFromText(spoken);
    const effectiveLang =
      !requestedLang || requestedLang === "auto"
        ? detected
        : detected !== "en" && requestedLang === "en"
        ? detected
        : requestedLang;
    const langMeta = getSpeechLanguage(effectiveLang);

    // Tier 1: Self-hosted Indic Parler-TTS (via INDIC_VOICE_URL or NEURAL_TTS_URL)
    const indicVoiceUrl = process.env.INDIC_VOICE_URL?.trim();
    const neuralTtsUrl = process.env.NEURAL_TTS_URL?.trim();

    if (indicVoiceUrl) {
      try {
        const res = await fetch(`${indicVoiceUrl.replace(/\/+$/, "")}/tts`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: spoken,
            lang: langMeta.code,
            speaker: langMeta.parlerSpeaker,
            emotion,
            description: buildParlerCaption(langMeta.parlerSpeaker, emotion),
          }),
          signal: req.signal,
        });
        if (res.ok && res.body) {
          return new Response(res.body, {
            headers: {
              "Content-Type": res.headers.get("content-type") || "audio/wav",
              "X-Ecoli-TTS-Engine": "indic-parler-tts",
              "Cache-Control": "no-store",
            },
          });
        }
      } catch {
        // fall through cleanly to Tier 2 Edge Neural TTS
      }
    }

    if (neuralTtsUrl) {
      try {
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (process.env.NEURAL_TTS_API_KEY) {
          headers.Authorization = `Bearer ${process.env.NEURAL_TTS_API_KEY}`;
        }
        const upstream = await fetch(neuralTtsUrl, {
          method: "POST",
          headers,
          body: JSON.stringify({
            model: process.env.NEURAL_TTS_MODEL || "tts-1",
            input: spoken,
            voice: process.env.NEURAL_TTS_VOICE || "alloy",
            language: langMeta.code,
            response_format: "mp3",
          }),
          signal: req.signal,
        });
        if (upstream.ok && upstream.body) {
          return new Response(upstream.body, {
            headers: {
              "Content-Type": upstream.headers.get("content-type") || "audio/mpeg",
              "X-Ecoli-TTS-Engine": "neural-tts",
              "Cache-Control": "no-store",
            },
          });
        }
      } catch {
        // fall through cleanly to Tier 2 Edge Neural TTS
      }
    }

    // Tier 1.5: Gemini Neural TTS (gemini-3.8-flash-tts -> gemini-3.8-flash-lite-tts)
    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    if (geminiKey) {
      const ttsModels = Array.from(
        new Set(
          [
            process.env.GEMINI_TTS_MODEL?.trim(),
            "gemini-3.8-flash-tts",
            "gemini-3.8-flash-lite-tts",
          ].filter((m): m is string => Boolean(m))
        )
      );
      const voiceName =
        emotion === "examiner_calm"
          ? "Charon"
          : emotion === "celebratory"
          ? "Puck"
          : "Kore";
      const styleHint =
        emotion === "reassuring_slow"
          ? "Speak slowly, warmly, and patiently"
          : emotion === "celebratory"
          ? "Speak cheerfully and energetically"
          : emotion === "examiner_calm"
          ? "Speak clearly at a calm, steady pace"
          : "Speak warmly and conversationally";

      for (const ttsModel of ttsModels) {
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 10000);
          const onAbort = () => controller.abort();
          req.signal?.addEventListener("abort", onAbort, { once: true });

          const gRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${ttsModel}:generateContent?key=${encodeURIComponent(geminiKey)}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [
                  {
                    parts: [
                      {
                        text: `${styleHint} in ${langMeta.name}. Read aloud exactly: ${spoken}`,
                      },
                    ],
                  },
                ],
                generationConfig: {
                  responseModalities: ["AUDIO"],
                  speechConfig: {
                    voiceConfig: {
                      prebuiltVoiceConfig: { voiceName },
                    },
                  },
                },
              }),
              signal: controller.signal,
            }
          );
          clearTimeout(timer);
          req.signal?.removeEventListener("abort", onAbort);

          if (gRes.ok) {
            const gData = await gRes.json();
            const part = gData?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
            if (part?.data && typeof part.data === "string") {
              const audioBuf = Buffer.from(part.data, "base64");
              const mime = String(part.mimeType || "audio/wav");
              if (audioBuf.length > 100 && mime.startsWith("audio/wav")) {
                return new Response(audioBuf, {
                  headers: {
                    "Content-Type": "audio/wav",
                    "X-Ecoli-TTS-Engine": "gemini-tts",
                    "X-Ecoli-TTS-Model": ttsModel,
                    "X-Ecoli-TTS-Voice": voiceName,
                    "Cache-Control": "no-store",
                  },
                });
              }
            }
          }
        } catch {
          // fall through to next Gemini TTS model or Edge Neural TTS
        }
      }
    }

    // Tier 2: Built-in Zero-GPU Microsoft Edge Neural TTS (instant ~250ms across Urdu, Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, English, etc.)
    const tts = new MsEdgeTTS({ connectionTimeoutMs: 7000, synthesisTimeoutMs: 12000 });
    try {
      await tts.setMetadata(langMeta.edgeVoice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      const rate =
        emotion === "reassuring_slow"
          ? "-10%"
          : emotion === "celebratory"
          ? "+5%"
          : emotion === "examiner_calm"
          ? "-4%"
          : "+0%";
      const { audioStream } = tts.toStream(spoken, { rate });

      const chunks: Buffer[] = [];
      await new Promise<void>((resolve, reject) => {
        audioStream.on("data", (chunk: Buffer) => chunks.push(Buffer.from(chunk)));
        audioStream.on("end", () => resolve());
        audioStream.on("error", (err: Error) => reject(err));
      });

      const audioBuffer = Buffer.concat(chunks);
      if (audioBuffer.length > 100) {
        return new Response(audioBuffer, {
          headers: {
            "Content-Type": "audio/mpeg",
            "X-Ecoli-TTS-Engine": "edge-neural-tts",
            "X-Ecoli-TTS-Voice": langMeta.edgeVoice,
            "Cache-Control": "no-store",
          },
        });
      }
    } catch (edgeErr) {
      console.warn("Edge-TTS fallback triggered:", (edgeErr as Error)?.message || edgeErr);
    } finally {
      try {
        tts.close();
      } catch {
        // ignore
      }
    }

    // Tier 3: Offline browser safety net
    return NextResponse.json({ fallback: "browser", engine: "browser-tts" });
  } catch (err) {
    console.error("TTS route error:", err);
    return NextResponse.json({ fallback: "browser", engine: "browser-tts" }, { status: 500 });
  }
}
