"use client";

import React, { useEffect, useRef } from "react";

interface CardCanvasBackdropProps {
  preset: "waves" | "helix" | "orbit" | "neural" | "curve" | "particles" | "cosmic";
  color: string;
  paused?: boolean;
  className?: string;
}

export function CardCanvasBackdrop({
  preset,
  color,
  paused = false,
  className = "",
}: CardCanvasBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let t = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const w = canvas.getBoundingClientRect().width;
      const h = canvas.getBoundingClientRect().height;
      ctx.clearRect(0, 0, w, h);

      if (!paused) t += 0.015;

      const cx = w / 2;
      const cy = h / 2;

      if (preset === "cosmic") {
        // Luminous multi-ring accretion orbit + subtle floating starfield
        for (let i = 0; i < 65; i++) {
          const sx = ((i * 137.5) % 100) / 100 * w;
          const sy = ((i * 73.1) % 100) / 100 * h;
          const alpha = 0.18 + 0.35 * Math.abs(Math.sin(t + i));
          ctx.fillStyle = `rgba(226, 232, 240, ${alpha})`;
          ctx.beginPath();
          ctx.arc(sx, sy, (i % 3 === 0 ? 1.6 : 1), 0, Math.PI * 2);
          ctx.fill();
        }
        const rxBase = Math.min(w, h) * 0.42;
        for (let r = 0; r < 14; r++) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(-0.18 + Math.sin(t * 0.3 + r * 0.1) * 0.03);
          ctx.strokeStyle = r % 2 === 0 ? "rgba(56, 189, 248, 0.14)" : "rgba(52, 211, 153, 0.12)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(0, 0, rxBase * (0.45 + r * 0.055), rxBase * (0.14 + r * 0.022), 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      } else if (preset === "waves") {
        ctx.strokeStyle = color;
        for (let i = 0; i < 12; i++) {
          ctx.globalAlpha = 0.06 + (i % 3) * 0.03;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          const radius = ((t * 28 + i * 32) % (Math.max(w, h) * 0.72)) + 16;
          ctx.arc(cx, cy * 0.85, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (preset === "helix") {
        const steps = 28;
        for (let i = 0; i < steps; i++) {
          const y = (h / (steps + 2)) * (i + 1.5);
          const phase = i * 0.42 + t * 1.4;
          const x1 = cx + Math.sin(phase) * (w * 0.24);
          const x2 = cx - Math.sin(phase) * (w * 0.24);
          ctx.strokeStyle = color;
          ctx.globalAlpha = 0.16;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(x1, y);
          ctx.lineTo(x2, y);
          ctx.stroke();

          ctx.fillStyle = color;
          ctx.globalAlpha = 0.35;
          ctx.beginPath();
          ctx.arc(x1, y, 3, 0, Math.PI * 2);
          ctx.arc(x2, y, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (preset === "orbit") {
        for (let i = 1; i <= 5; i++) {
          const rx = w * (0.12 * i);
          const ry = h * (0.06 * i);
          ctx.strokeStyle = color;
          ctx.globalAlpha = 0.12;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, ry, 0.3, 0, Math.PI * 2);
          ctx.stroke();

          const angle = t * (1.4 / i) + i * 1.2;
          const px = cx + Math.cos(angle) * rx;
          const py = cy + Math.sin(angle) * ry;
          ctx.fillStyle = color;
          ctx.globalAlpha = 0.55;
          ctx.beginPath();
          ctx.arc(px, py, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (preset === "neural") {
        const layers = [4, 6, 5, 3];
        const coords: Array<Array<{ x: number; y: number }>> = layers.map((count, li) => {
          const x = w * (0.16 + (li / (layers.length - 1)) * 0.68);
          return Array.from({ length: count }, (_, ni) => ({
            x,
            y: h * (0.22 + ((ni + 0.5) / count) * 0.56),
          }));
        });
        ctx.strokeStyle = color;
        for (let l = 0; l < coords.length - 1; l++) {
          for (let i = 0; i < coords[l].length; i++) {
            for (let j = 0; j < coords[l + 1].length; j++) {
              const pulse = 0.05 + 0.1 * Math.abs(Math.sin(t * 1.5 + i + j * 0.7));
              ctx.globalAlpha = pulse;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(coords[l][i].x, coords[l][i].y);
              ctx.lineTo(coords[l + 1][j].x, coords[l + 1][j].y);
              ctx.stroke();
            }
          }
        }
        ctx.fillStyle = color;
        for (const layer of coords) {
          for (const node of layer) {
            ctx.globalAlpha = 0.38;
            ctx.beginPath();
            ctx.arc(node.x, node.y, 3.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (preset === "curve") {
        ctx.strokeStyle = color;
        for (let k = 0; k < 5; k++) {
          ctx.globalAlpha = 0.1 + k * 0.04;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          for (let x = 0; x <= w; x += 6) {
            const nx = (x / w) * 6 - 3;
            const y = cy + Math.sin(nx * 1.3 + t + k * 0.6) * (h * 0.14) - k * 12;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      } else {
        // particles
        for (let i = 0; i < 36; i++) {
          const x = ((i * 97 + t * (14 + (i % 7) * 5)) % (w + 20)) - 10;
          const y = ((i * 53 + Math.sin(t + i) * 35) % h + h) % h;
          ctx.fillStyle = color;
          ctx.globalAlpha = 0.15 + (i % 4) * 0.08;
          ctx.beginPath();
          ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [preset, color, paused]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none w-full h-full block ${className}`}
    />
  );
}
