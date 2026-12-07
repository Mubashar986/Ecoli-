"use client";

import React, { useMemo } from "react";
import katex from "katex";

interface MathTextProps {
  latex: string;
  display?: boolean;
  className?: string;
}

export function MathText({ latex, display = false, className = "" }: MathTextProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: display,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      return latex;
    }
  }, [latex, display]);

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
