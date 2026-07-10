"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The looping hero demonstration of "The Resolve" — a simulated live caption
 * where a jargon term is highlighted and translated, so a visitor understands
 * the product in five seconds without reading marketing copy.
 */

type Sample = {
  before: string;
  term: string;
  after: string;
  explanation: string;
};

const SAMPLES: Sample[] = [
  {
    before: "Your echocardiogram shows mild ",
    term: "stenosis",
    after: " of the aortic valve.",
    explanation: "A narrowing — the valve opening is tighter than it should be.",
  },
  {
    before: "We’ll start you on a statin for the ",
    term: "hyperlipidemia",
    after: " we found.",
    explanation: "Too much fat, like cholesterol, in your blood.",
  },
  {
    before: "Good news — the biopsy came back ",
    term: "benign",
    after: ".",
    explanation: "Not cancer, and not dangerous.",
  },
];

type Phase = "typing" | "resolved" | "card";

export default function HeroDemo() {
  const [sampleIdx, setSampleIdx] = useState(0);
  const [wordsShown, setWordsShown] = useState(0);
  const [phase, setPhase] = useState<Phase>("typing");
  const [reducedMotion, setReducedMotion] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const sample = SAMPLES[sampleIdx];
  const words = `${sample.before}${sample.term}${sample.after}`.split(" ");

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const schedule = (fn: () => void, ms: number) => {
      timers.current.push(setTimeout(fn, ms));
    };

    if (reducedMotion) {
      // No typing, no sweep: show the fully-resolved state, rotate slowly.
      setWordsShown(words.length);
      setPhase("card");
      schedule(() => {
        setSampleIdx((i) => (i + 1) % SAMPLES.length);
        setWordsShown(0);
        setPhase("typing");
      }, 6000);
    } else if (phase === "typing") {
      if (wordsShown < words.length) {
        schedule(() => setWordsShown((n) => n + 1), 120);
      } else {
        schedule(() => setPhase("resolved"), 350);
      }
    } else if (phase === "resolved") {
      schedule(() => setPhase("card"), 700);
    } else {
      schedule(() => {
        setSampleIdx((i) => (i + 1) % SAMPLES.length);
        setWordsShown(0);
        setPhase("typing");
      }, 3600);
    }

    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, [phase, wordsShown, reducedMotion, words.length]);

  const beforeWords = sample.before.trim().split(" ");
  const shownText = words.slice(0, wordsShown).join(" ");
  const termReached = wordsShown > beforeWords.length;
  const showResolve = phase !== "typing" || (reducedMotion && termReached);

  return (
    <div
      className="w-full rounded-2xl bg-chalk p-6 shadow-[0_24px_60px_-24px_rgba(18,43,38,0.35)] ring-1 ring-spruce/10 sm:p-8"
      aria-label="Demonstration of live captioning with a medical term translated to plain English"
    >
      <div className="flex items-center gap-2 text-sm font-bold tracking-wide text-verdigris">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-verdigris opacity-60 motion-reduce:hidden" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-verdigris" />
        </span>
        LIVE CAPTION
      </div>

      <p className="mt-4 min-h-[7.5rem] text-2xl leading-relaxed sm:min-h-[6.5rem] sm:text-[1.7rem]">
        {showResolve ? (
          <>
            {sample.before}
            <span className="jargon-term font-bold">{sample.term}</span>
            {sample.after}
          </>
        ) : (
          <>
            {shownText}
            {wordsShown < words.length && (
              <span
                className="ml-1 inline-block h-6 w-[3px] translate-y-1 animate-pulse bg-verdigris align-baseline"
                aria-hidden
              />
            )}
          </>
        )}
      </p>

      <div
        className={`mt-4 overflow-hidden transition-all duration-300 motion-reduce:transition-none ${
          phase === "card" ? "max-h-40 opacity-100" : "max-h-0 opacity-0"
        }`}
        aria-hidden={phase !== "card"}
      >
        <div className="rounded-xl border-l-4 border-signal bg-signal-soft/50 p-4">
          <div className="text-sm font-bold text-signal">
            {sample.term} <span aria-hidden>↓</span>
            <span className="sr-only">translated:</span>
          </div>
          <p className="mt-1 text-lg leading-snug">{sample.explanation}</p>
        </div>
      </div>
    </div>
  );
}
