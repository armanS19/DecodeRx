/**
 * Transcription stage. This dummy implementation proves the streaming
 * pipeline end-to-end; it is swapped for the Whisper API in the next step.
 */

const DUMMY_LINES = [
  "This is a dummy transcript of your audio chunk.",
  "Your blood pressure readings show mild hypertension.",
  "We should discuss the results of your echocardiogram.",
  "The biopsy came back benign, which is good news.",
];

let cursor = 0;

export async function transcribe(
  _audio: Buffer,
  _mimeType: string
): Promise<string> {
  const line = DUMMY_LINES[cursor % DUMMY_LINES.length];
  cursor += 1;
  return line;
}
