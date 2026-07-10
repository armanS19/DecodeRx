"use client";

import type { JargonHit } from "@/lib/protocol";

/**
 * The take-home card: every term decoded during the session, presented as
 * something a patient could screenshot on the way out of the appointment.
 */

function formatDuration(ms: number): string {
  const totalSec = Math.max(1, Math.round(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  if (min === 0) return `${sec} sec`;
  return sec === 0 ? `${min} min` : `${min} min ${sec} sec`;
}

export default function SessionSummary({
  jargon,
  startedAt,
  endedAt,
}: {
  jargon: JargonHit[];
  startedAt: Date;
  endedAt: Date;
}) {
  return (
    <div className="mx-auto w-full max-w-xl rounded-3xl bg-spruce p-2 shadow-[0_32px_80px_-32px_rgba(18,43,38,0.6)] sm:p-3">
      <div className="rounded-2xl bg-chalk px-6 py-8 sm:px-8">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-2 font-display text-lg font-bold tracking-tight">
            <span
              aria-hidden
              className="inline-block h-2.5 w-2.5 rotate-45 rounded-[2px] bg-signal"
            />
            Decode&nbsp;Rx
          </span>
          <span className="text-sm text-spruce/60">
            {startedAt.toLocaleDateString(undefined, {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        </div>

        <h2 className="mt-6 font-display text-2xl font-bold tracking-tight sm:text-3xl">
          What we decoded today
        </h2>
        <p className="mt-1 text-spruce/70">
          {jargon.length} {jargon.length === 1 ? "term" : "terms"} translated ·{" "}
          {formatDuration(endedAt.getTime() - startedAt.getTime())} of
          conversation
        </p>

        <dl className="mt-6 space-y-5 border-t border-spruce/10 pt-6">
          {jargon.map((j) => (
            <div key={j.term.toLowerCase()}>
              <dt className="text-sm font-bold uppercase tracking-wide text-signal">
                {j.term.toLowerCase()}
              </dt>
              <dd className="mt-0.5 text-lg leading-snug">{j.explanation}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-8 border-t border-spruce/10 pt-4 text-xs leading-relaxed text-spruce/50">
          Plain-English explanations to help you follow along — not medical
          advice. If anything here doesn’t match what your clinician said,
          trust your clinician. Nothing from this session was stored.
        </p>
      </div>
    </div>
  );
}
