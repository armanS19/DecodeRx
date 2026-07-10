"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Microphone capture hook.
 *
 * Rather than using MediaRecorder's `timeslice` (which emits headerless
 * continuation chunks that can't be decoded standalone), we cycle the
 * recorder: record ~3s, stop, emit one complete self-contained audio file,
 * start again. Each emitted Blob can be transcribed independently.
 *
 * Privacy: audio lives only in these in-memory Blobs. Nothing is written to
 * disk or persisted anywhere — each chunk is handed to `onChunk` and released.
 */

export type RecorderState = "idle" | "requesting" | "recording" | "error";

const CHUNK_MS = 3000;

export function pickMimeType(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  return ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((t) =>
    MediaRecorder.isTypeSupported(t)
  );
}

export function useRecorder(onChunk: (chunk: Blob) => void) {
  const [state, setState] = useState<RecorderState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [level, setLevel] = useState(0);

  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const cycleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stoppingRef = useRef(false);
  const rafRef = useRef(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const onChunkRef = useRef(onChunk);
  onChunkRef.current = onChunk;

  const startCycle = useCallback((stream: MediaStream, mimeType?: string) => {
    const rec = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    recorderRef.current = rec;
    const parts: BlobPart[] = [];
    rec.ondataavailable = (e) => {
      if (e.data.size > 0) parts.push(e.data);
    };
    rec.onstop = () => {
      const blob = new Blob(parts, { type: rec.mimeType || "audio/webm" });
      if (blob.size > 0) onChunkRef.current(blob);
      if (!stoppingRef.current && stream.active) startCycle(stream, mimeType);
    };
    rec.start();
    cycleTimerRef.current = setTimeout(() => {
      if (rec.state !== "inactive") rec.stop();
    }, CHUNK_MS);
  }, []);

  const teardown = useCallback(() => {
    stoppingRef.current = true;
    if (cycleTimerRef.current) clearTimeout(cycleTimerRef.current);
    const rec = recorderRef.current;
    if (rec && rec.state !== "inactive") rec.stop();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    cancelAnimationFrame(rafRef.current);
    audioCtxRef.current?.close().catch(() => {});
    audioCtxRef.current = null;
    setLevel(0);
  }, []);

  const start = useCallback(async () => {
    setError(null);
    setState("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      streamRef.current = stream;
      stoppingRef.current = false;

      // Live mic-level meter so the user can see we're hearing them.
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (const v of data) {
          const d = (v - 128) / 128;
          sum += d * d;
        }
        setLevel(Math.min(1, Math.sqrt(sum / data.length) * 3.5));
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);

      startCycle(stream, pickMimeType());
      setState("recording");
    } catch (err) {
      setError(
        err instanceof DOMException && err.name === "NotAllowedError"
          ? "Microphone access was denied. Allow the microphone in your browser settings to use live captions."
          : "Couldn't access a microphone on this device."
      );
      setState("error");
    }
  }, [startCycle]);

  const stop = useCallback(() => {
    teardown();
    setState("idle");
  }, [teardown]);

  // Release the mic if the component unmounts mid-session.
  useEffect(() => teardown, [teardown]);

  return { state, error, level, start, stop };
}
