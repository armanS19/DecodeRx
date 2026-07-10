"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Caption, ClientMessage, ServerMessage } from "./protocol";

/**
 * Manages the WebSocket connection to the Decode Rx backend: streams audio
 * chunks up, folds caption/jargon messages into React state as they arrive.
 * Jargon messages may lag their caption — they attach to it by captionId.
 */

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:8787";

export type SocketState = "disconnected" | "connecting" | "connected";

export function useCaptionSocket() {
  const [socketState, setSocketState] = useState<SocketState>("disconnected");
  const [captions, setCaptions] = useState<Caption[]>([]);
  const [socketError, setSocketError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  const connect = useCallback((mimeType: string) => {
    setSocketError(null);
    setCaptions([]);
    setSocketState("connecting");

    const ws = new WebSocket(WS_URL);
    ws.binaryType = "arraybuffer";
    wsRef.current = ws;

    ws.onopen = () => {
      const hello: ClientMessage = { type: "start", mimeType };
      ws.send(JSON.stringify(hello));
      setSocketState("connected");
    };

    ws.onmessage = (event) => {
      let msg: ServerMessage;
      try {
        msg = JSON.parse(event.data as string) as ServerMessage;
      } catch {
        return;
      }
      if (msg.type === "caption") {
        const { id, text } = msg;
        setCaptions((prev) => [...prev, { id, text, jargon: [] }]);
      } else if (msg.type === "jargon") {
        const { captionId, term, explanation, source } = msg;
        setCaptions((prev) =>
          prev.map((c) =>
            c.id === captionId &&
            !c.jargon.some(
              (j) => j.term.toLowerCase() === term.toLowerCase()
            )
              ? { ...c, jargon: [...c.jargon, { term, explanation, source }] }
              : c
          )
        );
      } else if (msg.type === "error") {
        setSocketError(msg.message);
      }
    };

    ws.onerror = () => {
      setSocketError(
        "Couldn't reach the captioning service. Is the backend running?"
      );
    };

    ws.onclose = () => {
      setSocketState("disconnected");
    };
  }, []);

  const sendChunk = useCallback(async (blob: Blob) => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    ws.send(await blob.arrayBuffer());
  }, []);

  const disconnect = useCallback(() => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      const bye: ClientMessage = { type: "end" };
      ws.send(JSON.stringify(bye));
      ws.close();
    }
    wsRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      wsRef.current?.close();
      wsRef.current = null;
    };
  }, []);

  return {
    socketState,
    socketError,
    captions,
    connect,
    sendChunk,
    disconnect,
  };
}
