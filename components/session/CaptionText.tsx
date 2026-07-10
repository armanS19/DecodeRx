"use client";

import { useId, useState } from "react";
import type { Caption, JargonHit } from "@/lib/protocol";

/**
 * Renders a caption with detected jargon wrapped in "The Resolve" treatment:
 * an amber sweep that settles into a dotted underline, with a plain-English
 * translation card on hover, keyboard focus, or tap.
 */

function JargonTerm({ term, explanation }: JargonHit) {
  const [open, setOpen] = useState(false);
  const tooltipId = useId();

  return (
    <span className="relative inline-block">
      <button
        type="button"
        className="jargon-term inline align-baseline font-bold text-inherit"
        aria-describedby={open ? tooltipId : undefined}
        aria-expanded={open}
        aria-label={`${term} — show plain-English explanation`}
        onClick={() => setOpen((o) => !o)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
        }}
      >
        {term}
      </button>
      {open && (
        <span
          role="tooltip"
          id={tooltipId}
          className="absolute bottom-full left-1/2 z-20 mb-2 block w-64 max-w-[80vw] -translate-x-1/2 rounded-xl border-l-4 border-signal bg-chalk p-3 text-left shadow-[0_12px_32px_-8px_rgba(18,43,38,0.35)] ring-1 ring-spruce/10"
        >
          <span className="block text-sm font-bold text-signal">
            {term.toLowerCase()} <span aria-hidden>↓</span>
          </span>
          <span className="mt-0.5 block text-base leading-snug text-spruce">
            {explanation}
          </span>
        </span>
      )}
    </span>
  );
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export default function CaptionText({ caption }: { caption: Caption }) {
  if (caption.jargon.length === 0) return <>{caption.text}</>;

  const byTerm = new Map(
    caption.jargon.map((j) => [j.term.toLowerCase(), j])
  );
  const alternation = caption.jargon
    .map((j) => j.term)
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
    .join("|");
  // Capture includes an optional plural "s" so "statins" stays intact on screen.
  const parts = caption.text.split(new RegExp(`\\b((?:${alternation})s?)\\b`, "gi"));

  return (
    <>
      {parts.map((part, i) => {
        if (i % 2 === 0) return part;
        const hit =
          byTerm.get(part.toLowerCase()) ??
          byTerm.get(part.toLowerCase().replace(/s$/, ""));
        return hit ? (
          <JargonTerm key={i} {...hit} term={part} />
        ) : (
          part
        );
      })}
    </>
  );
}
