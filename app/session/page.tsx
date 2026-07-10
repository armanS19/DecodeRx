"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { pickMimeType, useRecorder } from "@/lib/useRecorder";
import { useCaptionSocket } from "@/lib/useCaptionSocket";
import CaptionText from "@/components/session/CaptionText";
import SessionSummary from "@/components/session/SessionSummary";
import type { JargonHit } from "@/lib/protocol";

type Phase = "idle" | "live" | "ended";

function LevelMeter({ level, active }: { level: number; active: boolean }) {
  const bars = [0.15, 0.35, 0.55, 0.75, 0.95];
  return (
    <div className="flex h-8 items-end gap-1" aria-hidden>
      {bars.map((threshold, i) => (
        <span
          key={i}
          className={`w-1.5 rounded-full transition-all duration-100 ${
            active && level >= threshold * 0.6
              ? "bg-verdigris"
              : "bg-spruce/15"
          }`}
          style={{ height: `${30 + i * 17.5}%` }}
        />
      ))}
    </div>
  );
}

export default function SessionPage() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [startedAt, setStartedAt] = useState<Date | null>(null);
  const [endedAt, setEndedAt] = useState<Date | null>(null);
  const socket = useCaptionSocket();
  const endRef = useRef<HTMLDivElement>(null);

  const handleChunk = useCallback(
    (blob: Blob) => {
      console.log(
        `[decode-rx] audio chunk captured: ${blob.size} bytes (${blob.type})`
      );
      void socket.sendChunk(blob);
    },
    [socket.sendChunk] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const recorder = useRecorder(handleChunk);
  const listening = recorder.state === "recording";

  // Every unique term decoded this session, in order of first appearance.
  const decodedTerms = useMemo(() => {
    const seen = new Set<string>();
    const terms: JargonHit[] = [];
    for (const caption of socket.captions) {
      for (const hit of caption.jargon) {
        const key = hit.term.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        terms.push(hit);
      }
    }
    return terms;
  }, [socket.captions]);

  // Keep the newest caption in view.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [socket.captions.length]);

  const begin = async () => {
    socket.connect(pickMimeType() ?? "audio/webm");
    await recorder.start();
    setStartedAt(new Date());
    setEndedAt(null);
    setPhase("live");
  };

  const end = () => {
    recorder.stop();
    socket.disconnect();
    setEndedAt(new Date());
    setPhase("ended");
  };

  const problem = recorder.error ?? socket.socketError;
  const showSummary =
    phase === "ended" && decodedTerms.length > 0 && startedAt && endedAt;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-spruce/10 bg-chalk px-6 py-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-display text-lg font-bold tracking-tight"
        >
          <span
            aria-hidden
            className="inline-block h-2.5 w-2.5 rotate-45 rounded-[2px] bg-signal"
          />
          Decode&nbsp;Rx
        </Link>

        <div
          className="flex items-center gap-2 text-sm font-bold"
          role="status"
        >
          <span
            aria-hidden
            className={`inline-block h-2.5 w-2.5 rounded-full ${
              listening
                ? "animate-pulse bg-verdigris motion-reduce:animate-none"
                : "bg-spruce/30"
            }`}
          />
          {listening
            ? "Listening"
            : recorder.state === "requesting"
              ? "Requesting microphone…"
              : phase === "ended"
                ? "Session ended"
                : "Not listening"}
        </div>

        {listening ? (
          <button
            onClick={end}
            className="rounded-full border-2 border-spruce/20 px-4 py-2 text-sm font-bold hover:border-spruce/50"
          >
            End session
          </button>
        ) : (
          <span className="w-24" aria-hidden />
        )}
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 py-10">
        {phase === "idle" && (
          <div className="my-auto text-center">
            <h1 className="font-display text-3xl font-bold tracking-tight">
              Live captioning
            </h1>
            <p className="mx-auto mt-3 max-w-md text-lg leading-relaxed text-spruce/75">
              Set your device where it can hear the conversation, then start.
              Captions appear here within a couple of seconds.
            </p>
            {problem && (
              <p
                role="alert"
                className="mx-auto mt-4 max-w-md rounded-xl bg-signal-soft px-4 py-3 text-sm font-bold text-signal"
              >
                {problem}
              </p>
            )}
          </div>
        )}

        {phase === "ended" &&
          (showSummary ? (
            <div className="py-6">
              <SessionSummary
                jargon={decodedTerms}
                startedAt={startedAt}
                endedAt={endedAt}
              />
            </div>
          ) : (
            <div className="my-auto text-center">
              <h1 className="font-display text-3xl font-bold tracking-tight">
                Session ended
              </h1>
              <p className="mx-auto mt-3 max-w-md text-lg leading-relaxed text-spruce/75">
                No medical jargon needed decoding this time. Start another
                session whenever you&rsquo;re ready.
              </p>
            </div>
          ))}

        {phase === "live" && (
          <div className="grid flex-1 gap-8 lg:grid-cols-[1fr_16rem]">
            <div
              className="flex flex-col justify-end gap-5 text-2xl leading-relaxed"
              aria-live="polite"
            >
              {problem && (
                <p
                  role="alert"
                  className="rounded-xl bg-signal-soft px-4 py-3 text-sm font-bold text-signal"
                >
                  {problem}
                </p>
              )}
              {socket.captions.length === 0 ? (
                <p className="text-spruce/40">
                  Listening… captions will appear here as you speak.
                </p>
              ) : (
                socket.captions.map((c) => (
                  <p key={c.id} className="caption-in">
                    <CaptionText caption={c} />
                  </p>
                ))
              )}
              <div ref={endRef} />
            </div>

            {/* Decoded-so-far panel: quiet running list, screenshot-ready at the end */}
            <aside
              className="hidden lg:block"
              aria-label="Terms decoded so far"
            >
              <div className="sticky top-24">
                <h2 className="text-xs font-bold uppercase tracking-widest text-spruce/50">
                  Decoded so far ({decodedTerms.length})
                </h2>
                <ul className="mt-3 space-y-2">
                  {decodedTerms.map((j) => (
                    <li
                      key={j.term.toLowerCase()}
                      className="rounded-xl border-l-4 border-signal bg-chalk p-3 ring-1 ring-spruce/10"
                    >
                      <span className="block text-sm font-bold text-signal">
                        {j.term.toLowerCase()}
                      </span>
                      <span className="mt-0.5 block text-sm leading-snug">
                        {j.explanation}
                      </span>
                    </li>
                  ))}
                  {decodedTerms.length === 0 && (
                    <li className="text-sm text-spruce/40">
                      Jargon translations will collect here.
                    </li>
                  )}
                </ul>
              </div>
            </aside>
          </div>
        )}
      </main>

      <footer className="sticky bottom-0 border-t border-spruce/10 bg-chalk px-6 py-4">
        <div className="mx-auto flex max-w-3xl items-center justify-center gap-6">
          {listening ? (
            <>
              <LevelMeter level={recorder.level} active />
              <button
                onClick={end}
                className="rounded-full bg-spruce px-7 py-3.5 text-lg font-bold text-chalk transition-colors hover:bg-spruce-soft"
              >
                ⏹ Stop listening
              </button>
            </>
          ) : (
            <button
              onClick={begin}
              disabled={recorder.state === "requesting"}
              className="rounded-full bg-verdigris px-7 py-3.5 text-lg font-bold text-chalk shadow-lg shadow-verdigris/25 transition-colors hover:bg-verdigris-deep disabled:opacity-60"
            >
              {phase === "ended" ? "⏺ Start a new session" : "⏺ Start listening"}
            </button>
          )}
        </div>
        <p className="mt-2 text-center text-xs text-spruce/50">
          Audio is processed in memory only and never stored. Prototype — not
          medical advice.
        </p>
      </footer>
    </div>
  );
}
