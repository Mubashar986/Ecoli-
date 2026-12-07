"use client";

import React, { useEffect, useState } from "react";
import { Maximize2, GitBranch } from "lucide-react";

interface MermaidBlockProps {
  title: string;
  chart: string;
  caption?: string;
  onPopOut?: () => void;
}

export function MermaidBlock({ title, chart, caption, onPopOut }: MermaidBlockProps) {
  const [svg, setSvg] = useState<string>("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const render = async () => {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          theme: "dark",
          themeVariables: {
            primaryColor: "#1c1917",
            primaryTextColor: "#f5f5f4",
            primaryBorderColor: "#f59e0b",
            lineColor: "#a8a29e",
            secondaryColor: "#141418",
            tertiaryColor: "#0c0a09",
          },
        });
        const id = `mmd-${Math.random().toString(36).slice(2, 9)}`;
        const out = await mermaid.render(id, chart);
        if (active) {
          setSvg(out.svg);
          setFailed(false);
        }
      } catch {
        if (active) setFailed(true);
      }
    };
    render();
    return () => {
      active = false;
    };
  }, [chart]);

  return (
    <div className="rounded-2xl bg-[#0c0c10] border border-white/[0.1] overflow-hidden">
      <div className="px-3.5 py-2 border-b border-white/[0.07] flex items-center justify-between gap-2 bg-[#121217]">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-200 truncate">
          <GitBranch className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          {title}
        </span>
        {onPopOut && (
          <button
            type="button"
            onClick={onPopOut}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium text-amber-300 hover:bg-amber-400/10 transition shrink-0"
          >
            <Maximize2 className="w-3 h-3" /> Expand
          </button>
        )}
      </div>

      <div className="p-4 overflow-x-auto flex justify-center">
        {failed ? (
          <pre className="text-xs font-mono text-stone-300 whitespace-pre-wrap">{chart}</pre>
        ) : svg ? (
          <div
            className="w-full flex justify-center [&_svg]:max-w-full [&_svg]:h-auto"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        ) : (
          <div className="h-28 w-full rounded-xl bg-white/[0.03] animate-pulse" />
        )}
      </div>

      {caption && (
        <p className="px-3.5 py-2 text-[11px] text-stone-400 border-t border-white/[0.06] bg-[#101014]">
          {caption}
        </p>
      )}
    </div>
  );
}
