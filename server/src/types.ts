/**
 * WebSocket message protocol between the browser and this service.
 * (Mirrored in the frontend at lib/protocol.ts — the two apps deploy
 * separately, so each carries its own copy of this small contract.)
 */

/** Client → server, JSON. Audio chunks are sent as raw binary frames. */
export type ClientMessage =
  | { type: "start"; mimeType: string }
  | { type: "end" };

/** Server → client, JSON. */
export type ServerMessage =
  | { type: "ready" }
  | { type: "caption"; id: number; text: string }
  | {
      type: "jargon";
      captionId: number;
      term: string;
      explanation: string;
      source: "glossary" | "llm";
    }
  | { type: "error"; message: string };
