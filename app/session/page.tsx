"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { useRecorder } from "@/lib/useRecorder";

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

  const handleChunk = useCallback((blob: Blob) => {
    // Pipeline verification step: chunks will stream to the WebSocket backend.
    console.log(
      `[decode-rx] audio chunk captured: ${blob.size} bytes (${blob.type})`
    );
  }, []);

  const recorder = useRecorder(handleChunk);
  const listening = recorder.state === "recording";

  const begin = async () => {
    await recorder.start();
    setPhase("live");
  };

  const end = () => {
    recorder.stop();
    setPhase("ended");
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b border-spruce/10 bg-chalk px-6 py-4">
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
          aria-live="polite"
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

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-10">
        {phase !== "live" && (
          <div className="my-auto text-center">
            <h1 className="font-display text-3xl font-bold tracking-tight">
              {phase === "ended" ? "Session ended" : "Live captioning"}
            </h1>
            <p className="mx-auto mt-3 max-w-md text-lg leading-relaxed text-spruce/75">
              {phase === "ended"
                ? "Thanks for trying Decode Rx. Start another session whenever you're ready."
                : "Set your device where it can hear the conversation, then start. Captions appear here within a couple of seconds."}
            </p>
            {recorder.error && (
              <p
                role="alert"
                className="mx-auto mt-4 max-w-md rounded-xl bg-signal-soft px-4 py-3 text-sm font-bold text-signal"
              >
                {recorder.error}
              </p>
            )}
          </div>
        )}

        {phase === "live" && (
          <div
            className="flex flex-1 flex-col justify-end gap-5 text-2xl leading-relaxed"
            aria-live="polite"
          >
            <p className="text-spruce/40">
              Listening… captions will appear here as you speak.
            </p>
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
