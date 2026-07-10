/**
 * WebSocket message protocol with the Decode Rx backend.
 * (Mirrored in server/src/types.ts — the two apps deploy separately,
 * so each carries its own copy of this small contract.)
 */

export type ClientMessage =
  | { type: "start"; mimeType: string }
  | { type: "end" };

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

export type JargonHit = {
  term: string;
  explanation: string;
  source: "glossary" | "llm";
};

export type Caption = {
  id: number;
  text: string;
  jargon: JargonHit[];
};
