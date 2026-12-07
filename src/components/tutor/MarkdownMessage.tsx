"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

export function MarkdownMessage({ content }: { content: string }) {
  return (
    <div
      dir="auto"
      className="ecoli-markdown prose prose-invert prose-sm max-w-full min-w-0 break-words overflow-x-hidden text-[15px] leading-[1.88] text-stone-200 [&_p]:my-2 [&_strong]:text-white [&_strong]:font-semibold [&_em]:text-amber-200/95 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:bg-white/[0.08] [&_code]:text-amber-200 [&_code]:font-mono [&_code]:text-xs [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:bg-[#0a0a0d] [&_pre]:border [&_pre]:border-white/10 [&_pre]:rounded-xl [&_pre]:p-3 [&_pre]:overflow-x-auto [&_pre]:max-w-full"
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
