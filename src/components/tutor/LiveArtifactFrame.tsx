"use client";

import React, { useState, useEffect, useId } from "react";
import { Maximize2, RotateCcw } from "lucide-react";
import { IconTutor } from "@/components/icons/EcoliIcons";

interface LiveArtifactFrameProps {
  title: string;
  caption?: string;
  html: string;
  height?: number;
  onPopOut?: () => void;
}

function normalizeArtifactHtml(raw: string): string {
  if (!raw) return "";
  let out = raw;
  // Unescape double-escaped JSON artifacts (e.g. literal "\n" or '\"' saved in HTML)
  if (out.includes("\\n") && !out.includes("\n")) {
    out = out
      .replace(/\\n/g, "\n")
      .replace(/\\t/g, "\t")
      .replace(/\\"/g, '"');
  } else if (/>\\n|;\\n|\{\\n|\}\\n|\\n</.test(out)) {
    out = out
      .replace(/([>;{}])\\n/g, "$1\n")
      .replace(/\\n([<}])/g, "\n$1")
      .replace(/\\t/g, "\t");
  }
  return out;
}

export function LiveArtifactFrame({
  title,
  caption,
  html,
  height,
  onPopOut,
}: LiveArtifactFrameProps) {
  const frameId = useId();
  const [reloadKey, setReloadKey] = useState(0);
  const [autoHeight, setAutoHeight] = useState<number>(height ?? 360);
  const cleanHtml = normalizeArtifactHtml(html);

  // Listen to ResizeObserver height broadcasts from inside the sandboxed iframe
  useEffect(() => {
    if (height) return;
    const onMsg = (e: MessageEvent) => {
      if (e.data && e.data.type === "ecoli-artifact-height" && e.data.id === frameId) {
        const next = Math.max(220, Math.min(640, Number(e.data.height) + 18));
        setAutoHeight(next);
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [frameId, height]);

  const srcDoc = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<style>
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 12px;
    background: #0b0b0f;
    color: #f5f5f4;
    font-family: Inter, "Noto Sans Arabic", "Noto Sans Devanagari", -apple-system, BlinkMacSystemFont, sans-serif;
    overflow-x: hidden;
    max-width: 100%;
  }
  #ecoli-root { max-width: 100%; overflow-x: auto; }
  * { max-width: 100%; }
  input[type="range"] { accent-color: #f59e0b; cursor: pointer; width: 100%; }
  button {
    background: #f59e0b;
    color: #0c0a09;
    border: 0;
    border-radius: 8px;
    padding: 6px 12px;
    font-weight: 700;
    cursor: pointer;
  }
  svg, canvas { max-width: 100%; height: auto; display: block; margin: 0 auto; }
</style>
</head>
<body>
<div id="ecoli-root">${cleanHtml}</div>
<script>
  (function() {
    var root = document.getElementById('ecoli-root');
    function sendHeight() {
      var h = Math.ceil(document.body.scrollHeight);
      window.parent.postMessage({ type: 'ecoli-artifact-height', id: ${JSON.stringify(frameId)}, height: h }, '*');
    }
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(sendHeight).observe(root);
    }
    window.addEventListener('load', sendHeight);
    setTimeout(sendHeight, 80);
    setTimeout(sendHeight, 350);
  })();
</script>
</body>
</html>`;

  return (
    <div className="ecoli-dark-surface rounded-2xl bg-[#0b0b0f] border border-white/[0.09] overflow-hidden max-w-full">
      <div className="px-4 py-2.5 border-b border-white/[0.07] flex items-center justify-between gap-2 bg-[#111116]">
        <span className="inline-flex items-center gap-2 text-xs font-semibold text-stone-100 truncate">
          <IconTutor className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          {title}
        </span>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            title="Reset simulation"
            aria-label="Reset simulation"
            className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-white/[0.06] transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          {onPopOut && (
            <button
              type="button"
              onClick={onPopOut}
              title="Open in side-by-side Artifact Canvas"
              aria-label="Open in side-by-side Artifact Canvas"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-amber-300 hover:bg-amber-400/10 transition"
            >
              <Maximize2 className="w-3 h-3" /> Expand
            </button>
          )}
        </div>
      </div>

      <iframe
        key={reloadKey}
        title={title}
        srcDoc={srcDoc}
        sandbox="allow-scripts"
        scrolling="no"
        style={{
          width: "100%",
          height: `${height ?? autoHeight}px`,
          border: 0,
          display: "block",
          transition: "height 180ms ease",
        }}
      />

      {caption && (
        <p className="px-4 py-2.5 text-[11px] text-stone-400 border-t border-white/[0.06] bg-[#0f0f13]">
          {caption}
        </p>
      )}
    </div>
  );
}
