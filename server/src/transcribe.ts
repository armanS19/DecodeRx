/**
 * Transcription stage.
 *
 * With OPENAI_API_KEY set, audio chunks go to the OpenAI Whisper API.
 * Without it, a scripted mock transcript keeps the whole pipeline usable
 * for local development and keyless demos.
 *
 * PRIVACY: the audio buffer is used only for the duration of this call.
 * It is never written to disk, logged, or stored.
 */

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const WHISPER_MODEL = process.env.WHISPER_MODEL ?? "whisper-1";

export const transcriptionMode: "whisper" | "mock" = OPENAI_API_KEY
  ? "whisper"
  : "mock";

/**
 * Whisper is known to hallucinate these on silent/near-silent chunks.
 * Dropping them beats captioning a quiet exam room with "Thanks for watching!".
 */
const SILENCE_HALLUCINATIONS = new Set([
  "you",
  "thank you",
  "thanks",
  "thank you for watching",
  "thanks for watching",
  "bye",
  "the end",
]);

function isHallucination(text: string): boolean {
  const normalized = text.toLowerCase().replace(/[.!,?]/g, "").trim();
  return normalized.length === 0 || SILENCE_HALLUCINATIONS.has(normalized);
}

function fileExtension(mimeType: string): string {
  if (mimeType.includes("mp4")) return "mp4";
  if (mimeType.includes("ogg")) return "ogg";
  if (mimeType.includes("wav")) return "wav";
  return "webm";
}

async function transcribeWithWhisper(
  audio: Buffer,
  mimeType: string
): Promise<string> {
  const form = new FormData();
  form.append("model", WHISPER_MODEL);
  form.append("language", "en");
  form.append(
    "file",
    new Blob([new Uint8Array(audio)], { type: mimeType }),
    `chunk.${fileExtension(mimeType)}`
  );

  const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: { authorization: `Bearer ${OPENAI_API_KEY}` },
    body: form,
  });
  if (!res.ok) {
    throw new Error(`Whisper API ${res.status}: ${await res.text()}`);
  }
  const json = (await res.json()) as { text?: string };
  return json.text?.trim() ?? "";
}

/** Keyless local/demo mode: realistic clinician lines, in order. */
const MOCK_LINES = [
  "Good morning, thanks for coming in today.",
  "Your blood pressure readings show mild hypertension.",
  "The echocardiogram found some stenosis in the aortic valve.",
  "We'll start you on a statin for the hyperlipidemia.",
  "The biopsy results came back benign, which is good news.",
  "I'd like you back in three months for a follow-up.",
];
let mockCursor = 0;

export async function transcribe(
  audio: Buffer,
  mimeType: string
): Promise<string> {
  if (transcriptionMode === "mock") {
    const line = MOCK_LINES[mockCursor % MOCK_LINES.length];
    mockCursor += 1;
    return line;
  }
  const text = await transcribeWithWhisper(audio, mimeType);
  return isHallucination(text) ? "" : text;
}
