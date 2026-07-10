try {
  process.loadEnvFile(); // optional local .env; hosted envs inject vars directly
} catch {
  /* no .env file present */
}

import { createServer } from "node:http";
import { WebSocketServer, WebSocket } from "ws";
import { transcribe, transcriptionMode } from "./transcribe.js";
import { findGlossaryTerms, isInGlossary } from "./jargon.js";
import {
  detectJargonWithClaude,
  findCachedLlmTerms,
  llmFallbackEnabled,
} from "./claude.js";
import type { ClientMessage, ServerMessage } from "./types.js";

/**
 * Decode Rx realtime backend.
 *
 * Browser mic chunks arrive as binary WebSocket frames. Each chunk is
 * transcribed, appended to the session's rolling transcript, and the caption
 * is pushed back immediately. Jargon detection (added in later stages) runs
 * after the caption is sent — captions are never blocked on it.
 *
 * PRIVACY: audio buffers exist only for the lifetime of the transcription
 * call below. They are never written to disk, a database, or logs.
 */

const PORT = Number(process.env.PORT ?? 8787);

interface Session {
  mimeType: string;
  transcript: string[];
  nextCaptionId: number;
}

function send(ws: WebSocket, msg: ServerMessage) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg));
}

/**
 * Second-stage jargon detection for one caption: emit any LLM-explained
 * terms we've cached from earlier sentences immediately, then ask Claude
 * about the new sentence for anything the glossary missed.
 */
async function runLlmFallback(
  ws: WebSocket,
  captionId: number,
  text: string,
  glossaryHits: { term: string }[]
) {
  const alreadyFlagged = new Set(glossaryHits.map((h) => h.term.toLowerCase()));

  const emit = (term: string, explanation: string) => {
    const key = term.toLowerCase();
    if (alreadyFlagged.has(key) || isInGlossary(term)) return;
    alreadyFlagged.add(key);
    send(ws, { type: "jargon", captionId, term, explanation, source: "llm" });
  };

  // Cache hits cost nothing — no API call for terms explained earlier.
  for (const hit of findCachedLlmTerms(text)) emit(hit.term, hit.explanation);

  for (const hit of await detectJargonWithClaude(text)) {
    emit(hit.term, hit.explanation);
  }
}

const httpServer = createServer((req, res) => {
  // Health check endpoint for the hosting platform.
  res.writeHead(200, { "content-type": "text/plain" });
  res.end("decode-rx server ok");
});

const wss = new WebSocketServer({ server: httpServer });

wss.on("connection", (ws) => {
  const session: Session = {
    mimeType: "audio/webm",
    transcript: [],
    nextCaptionId: 1,
  };
  send(ws, { type: "ready" });

  ws.on("message", async (data, isBinary) => {
    if (isBinary) {
      const audio = Buffer.isBuffer(data)
        ? data
        : Buffer.concat((Array.isArray(data) ? data : [data]) as Buffer[]);
      // Chunks this small are silence or a truncated container — skip the API call.
      if (audio.length < 1_000) return;
      try {
        const started = Date.now();
        const text = (await transcribe(audio, session.mimeType)).trim();
        // Log timing only — never transcript content or audio.
        console.log(
          `chunk ${audio.length}B -> ${text.length} chars in ${Date.now() - started}ms`
        );
        if (!text) return;
        const id = session.nextCaptionId++;
        session.transcript.push(text);
        // Caption goes out immediately — jargon passes run after this.
        send(ws, { type: "caption", id, text });

        // Fast path: deterministic glossary lookup, effectively instant.
        const glossaryHits = findGlossaryTerms(text);
        for (const hit of glossaryHits) {
          send(ws, {
            type: "jargon",
            captionId: id,
            term: hit.term,
            explanation: hit.explanation,
            source: "glossary",
          });
        }

        // Smart path: Claude fallback for jargon the glossary missed.
        // Fire-and-forget — captions are never blocked on this.
        if (llmFallbackEnabled) {
          void runLlmFallback(ws, id, text, glossaryHits);
        }
      } catch (err) {
        console.error("transcription failed:", err);
        send(ws, {
          type: "error",
          message: "Transcription failed for one chunk of audio.",
        });
      }
      return;
    }

    try {
      const msg = JSON.parse(data.toString()) as ClientMessage;
      if (msg.type === "start") {
        session.mimeType = msg.mimeType || "audio/webm";
        session.transcript = [];
        session.nextCaptionId = 1;
      }
      // "end" currently needs no server-side action; the summary is
      // assembled client-side from messages already received.
    } catch {
      send(ws, { type: "error", message: "Unrecognized message." });
    }
  });
});

httpServer.listen(PORT, () => {
  console.log(
    `decode-rx server listening on :${PORT} (transcription: ${transcriptionMode}${
      transcriptionMode === "mock" ? " — set OPENAI_API_KEY for Whisper" : ""
    }, llm fallback: ${
      llmFallbackEnabled ? "on" : "off — set ANTHROPIC_API_KEY to enable"
    })`
  );
});
