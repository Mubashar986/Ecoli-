import { NextResponse } from "next/server";
import { runEcoliHarness } from "@/harness/runtime";
import { getRecentMessages } from "@/harness/memory";
import { getEffectiveUserId, checkRateLimit } from "@/lib/auth";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get("sessionId") || "default-session";
  const messages = await getRecentMessages(sessionId, 40);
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
      });
      return NextResponse.json(result);
    }

    // Live SSE Stream (status -> progressive text deltas -> final widgets/actions/commands)
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const send = (event: string, data: unknown) => {
          controller.enqueue(
            encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
          );
        };

        try {
          const result = await runEcoliHarness({
            sessionId,
            message,
            imageDataUrl,
            activeScreen: body.activeScreen,
            userId,
            onStatus: (label) => send("status", { label }),
          });

          // Stream text smoothly in natural word chunks for responsive feel
          const words = result.text.split(/(\s+)/);
          let chunk = "";
          for (let i = 0; i < words.length; i++) {
            chunk += words[i];
            if (i % 4 === 3 || i === words.length - 1) {
              send("delta", { text: chunk });
              chunk = "";
              await new Promise((r) => setTimeout(r, 14));
            }
          }

          send("complete", result);
        } catch {
          send("error", { message: "Unable to complete response right now." });
        } finally {
          controller.close();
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
