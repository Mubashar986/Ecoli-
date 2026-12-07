import { NextResponse } from "next/server";
import { runEcoliHarness } from "@/harness/runtime";
import { getRecentMessages } from "@/harness/memory";
import { getCurrentUser, checkRateLimit } from "@/lib/auth";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to access Ecoli AI Tutor.", code: "AUTH_REQUIRED" },
      { status: 401 }
    );
  }
  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get("sessionId") || "default-session";
  const messages = await getRecentMessages(sessionId, 40, user.id);
  return NextResponse.json({ sessionId, messages });
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to chat with Ecoli AI Tutor.", code: "AUTH_REQUIRED" },
        { status: 401 }
      );
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!checkRateLimit(`tutor:${user.id}:${ip}`, 30, 60_000)) {
      return NextResponse.json(
        { error: "Too many Tutor requests. Please wait a moment." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const message = String(body.message || "").trim();
    const imageDataUrl = body.imageDataUrl ? String(body.imageDataUrl) : undefined;
    const sessionId = String(body.sessionId || "default-session");
    const wantStream = Boolean(body.stream);
    const voiceMode =
      body.voiceMode === "free" ||
      body.voiceMode === "feynman" ||
      body.voiceMode === "viva" ||
      body.voiceMode === "bilingual" ||
      body.voiceMode === "walkthrough"
        ? body.voiceMode
        : undefined;
    const languageCode = typeof body.languageCode === "string" ? body.languageCode.slice(0, 12) : undefined;
    const studentGrade = typeof body.studentGrade === "string" ? body.studentGrade.slice(0, 32) : undefined;
    const interruptedAfter =
      typeof body.interruptedAfter === "string" ? body.interruptedAfter.slice(0, 400) : undefined;

    if (!message && !imageDataUrl) {
      return NextResponse.json({ error: "Message or image required" }, { status: 400 });
    }

    if (!wantStream) {
      const result = await runEcoliHarness({
        sessionId,
        message,
        imageDataUrl,
        activeScreen: body.activeScreen,
        userId: user.id,
        voiceMode,
        languageCode,
        studentGrade,
        interruptedAfter,
        signal: req.signal,
      });
      return NextResponse.json(result);
    }

    // Live SSE Stream (status -> progressive text deltas -> final widgets/actions/commands)
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        let closed = false;
        const send = (event: string, data: unknown) => {
          if (closed || req.signal.aborted) return;
          try {
            controller.enqueue(
              encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
            );
          } catch {
            closed = true;
          }
        };

        try {
          const result = await runEcoliHarness({
            sessionId,
            message,
            imageDataUrl,
            activeScreen: body.activeScreen,
            userId: user.id,
            voiceMode,
            languageCode,
            interruptedAfter,
            signal: req.signal,
            onStatus: (label) => send("status", { label }),
          });

          if (result.isError) {
            send("error", { message: result.text, retryable: true });
            return;
          }

          const words = result.text.split(/(\s+)/);
          let chunk = "";
          for (let i = 0; i < words.length; i++) {
            if (closed || req.signal.aborted) break;
            chunk += words[i];
            if (i % 4 === 3 || i === words.length - 1) {
              send("delta", { text: chunk });
              chunk = "";
              await new Promise((r) => setTimeout(r, 10));
            }
          }

          send("complete", result);
        } catch {
          send("error", { message: "Unable to complete response right now." });
        } finally {
          if (!closed) {
            closed = true;
            try {
              controller.close();
            } catch {
              // ignore already-closed stream
            }
          }
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (err) {
    console.error("Tutor error:", err);
    return NextResponse.json({ error: "Tutor request failed" }, { status: 500 });
  }
}
