import { NextResponse } from "next/server";
import { runEcoliHarness } from "@/harness/runtime";
import { getRecentMessages } from "@/harness/memory";
import { getEffectiveUserId, checkRateLimit } from "@/lib/auth";

export async function GET(req: Request) {
  const userId = await getEffectiveUserId();
  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get("sessionId") || "default-session";
  const messages = await getRecentMessages(sessionId, 40, userId);
  return NextResponse.json({ sessionId, messages });
}

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!checkRateLimit(`tutor:${ip}`, 30, 60_000)) {
      return NextResponse.json(
        { error: "Too many Tutor requests. Please wait a moment." },
        { status: 429 }
      );
    }
    const userId = await getEffectiveUserId();
    const body = await req.json();
    const message = String(body.message || "").trim();
    const imageDataUrl = body.imageDataUrl ? String(body.imageDataUrl) : undefined;
    const sessionId = String(body.sessionId || "default-session");
    const wantStream = Boolean(body.stream);

    if (!message && !imageDataUrl) {
      return NextResponse.json({ error: "Message or image required" }, { status: 400 });
    }

    if (!wantStream) {
      const result = await runEcoliHarness({
        sessionId,
        message,
        imageDataUrl,
        activeScreen: body.activeScreen,
        userId,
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
            userId,
            signal: req.signal,
            onStatus: (label) => send("status", { label }),
          });

          const words = result.text.split(/(\s+)/);
          let chunk = "";
          for (let i = 0; i < words.length; i++) {
            if (closed || req.signal.aborted) break;
            chunk += words[i];
            if (i % 4 === 3 || i === words.length - 1) {
              send("delta", { text: chunk });
              chunk = "";
              await new Promise((r) => setTimeout(r, 12));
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
