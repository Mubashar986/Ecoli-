"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { Eraser, Trash2, Undo2, Send, Grid, PenTool } from "lucide-react";

interface VoiceWhiteboardProps {
  onSendSketch: (dataUrl: string, caption?: string) => void;
  compact?: boolean;
}

const COLORS = [
  { name: "Amber", hex: "#fbbf24" },
  { name: "White", hex: "#f5f5f4" },
  { name: "Sky", hex: "#38bdf8" },
  { name: "Emerald", hex: "#34d399" },
  { name: "Rose", hex: "#fb7185" },
];

export function VoiceWhiteboard({ onSendSketch, compact = false }: VoiceWhiteboardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const historyRef = useRef<ImageData[]>([]);
  const [color, setColor] = useState("#fbbf24");
  const [eraser, setEraser] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [hasStrokes, setHasStrokes] = useState(false);
  const [note, setNote] = useState("");

  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#0b0b10";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  useEffect(() => {
    initCanvas();
  }, [initCanvas]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    historyRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (historyRef.current.length > 20) historyRef.current.shift();

    drawingRef.current = true;
    canvas.setPointerCapture(e.pointerId);
    const pt = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = eraser ? 18 : 3.2;
    ctx.strokeStyle = eraser ? "#0b0b10" : color;
    setHasStrokes(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || historyRef.current.length === 0) return;
    const prev = historyRef.current.pop()!;
    ctx.putImageData(prev, 0, 0);
  };

  const handleClear = () => {
    historyRef.current = [];
    initCanvas();
    setHasStrokes(false);
  };

  const handleSend = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/png");
    onSendSketch(
      dataUrl,
      note.trim() || "Check my whiteboard sketch step by step and tell me if my logic is right."
    );
    setNote("");
  };

  return (
    <div className="w-full max-w-2xl rounded-2xl bg-[#101016] border border-white/[0.1] overflow-hidden shadow-2xl">
      {/* Toolbar */}
      <div className="px-3 py-2 border-b border-white/[0.08] flex items-center justify-between gap-2 flex-wrap bg-[#14141b]">
        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300 mr-1">
            <PenTool className="w-3.5 h-3.5" />
            Scratchpad
          </span>
          {COLORS.map((c) => (
            <button
              key={c.hex}
              type="button"
              onClick={() => {
                setColor(c.hex);
                setEraser(false);
              }}
              aria-label={`Pen color ${c.name}`}
              className={`w-5 h-5 rounded-full border transition cursor-pointer ${
                !eraser && color === c.hex
                  ? "border-white scale-110 ring-2 ring-amber-400/50"
                  : "border-white/20 opacity-75 hover:opacity-100"
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setEraser((v) => !v)}
            aria-label="Toggle eraser"
            className={`p-1.5 rounded-lg text-xs transition cursor-pointer ${
              eraser
                ? "bg-amber-400/20 text-amber-300"
                : "text-stone-400 hover:text-white hover:bg-white/[0.06]"
            }`}
          >
            <Eraser className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setShowGrid((v) => !v)}
            aria-label="Toggle grid"
            className={`p-1.5 rounded-lg text-xs transition cursor-pointer ${
              showGrid
                ? "bg-white/[0.08] text-stone-200"
                : "text-stone-500 hover:text-white hover:bg-white/[0.06]"
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleUndo}
            aria-label="Undo stroke"
            className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-white/[0.06] transition cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear whiteboard"
            className="p-1.5 rounded-lg text-stone-400 hover:text-rose-300 hover:bg-white/[0.06] transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div
        className="relative w-full touch-none select-none"
        style={{
          backgroundImage: showGrid
            ? "radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)"
            : undefined,
          backgroundSize: "20px 20px",
        }}
      >
        <canvas
          ref={canvasRef}
          width={720}
          height={compact ? 240 : 300}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-[220px] sm:h-[260px] cursor-crosshair block"
        />
        {!hasStrokes && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <p className="text-xs text-stone-500">
              Draw a circuit, free-body diagram, graph, or algebra step…
            </p>
          </div>
        )}
      </div>

      {/* Send Sketch Bar */}
      <div className="px-3 py-2 border-t border-white/[0.08] bg-[#14141b] flex items-center gap-2">
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Optional note (e.g. 'Check my circuit current direction')…"
          className="focus-ring-none flex-1 bg-transparent text-xs text-stone-200 placeholder:text-stone-500"
        />
        <button
          type="button"
          onClick={handleSend}
          disabled={!hasStrokes}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-400 hover:bg-amber-300 disabled:opacity-35 text-black text-xs font-semibold transition cursor-pointer shrink-0"
        >
          <Send className="w-3 h-3" />
          Show Tutor
        </button>
      </div>
    </div>
  );
}
