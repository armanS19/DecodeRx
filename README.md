# Decode Rx

**Your appointment, in plain English.** Real-time captioning for medical visits that catches clinical jargon and translates it into plain English — while the doctor is still talking.

Built with Next.js, WebSockets, OpenAI Whisper, and Claude. Designed around one moment: a confusing term **resolving** into something you understand (see [DESIGN.md](DESIGN.md)).

---

## What this is / isn't

**It is** an informational accessibility tool: live captions of a medical conversation with medical jargon underlined and explained in one plain-English sentence, plus a take-home summary of every term decoded during the session. It was built with Deaf/hard-of-hearing patients — and anyone who has nodded along at an appointment and googled in the parking lot — in mind.

**It is not** a diagnostic tool, a medical device, or medical advice. It never interprets results, recommends treatment, or replaces anything a clinician says. If an explanation here conflicts with what your clinician tells you, trust your clinician. Transcription and explanations can contain errors.

## Privacy

- **Audio is never stored.** Chunks are processed in memory on the server, sent to the transcription API, and discarded. Nothing is written to disk, a database, or logs (the server logs timing only, never content).
- **No accounts, no history.** The session summary lives only in your browser tab; refresh and it's gone.
- **This is a prototype and is *not* HIPAA-compliant.** Audio transits third-party APIs (OpenAI, Anthropic) under their standard API terms. Do not use it with real patient information (PHI).

## Architecture

```
Browser
  ├─ MediaRecorder captures mic audio (~3s self-contained chunks)
  ├─ chunks stream over WebSocket ──────────────┐
  │                                             ▼
  │                                   Node.js WS server (Railway)
  │                                     ├─ Whisper API → transcript segment
  │                                     ├─ append to rolling transcript
  │                                     ├─ ① glossary lookup (~200 terms, instant)
  │                                     └─ ② Claude Haiku fallback pass (async,
  │                                          per new sentence, cached per term)
  │   { caption }  ◄── pushed immediately ──────┤
  │   { jargon }   ◄── pushed as detected ──────┘
  ▼
Next.js frontend (Vercel)
  ├─ renders captions the moment they arrive
  ├─ overlays jargon underlines + tooltips as detections land
  └─ end of session → take-home summary of every decoded term
```

**Key latency decision:** captions and jargon detection are decoupled. Captions render the instant transcription returns; jargon explanations are allowed to lag and pop in. The glossary path is deterministic and free; the LLM path only sees the newest sentence and caches explanations per term, so a term costs at most one API call.

Without API keys the server runs in **mock mode** (scripted clinician lines) so the full pipeline is demoable keylessly.

## Running locally

```bash
# 1. Backend (terminal 1)
cd server
npm install
cp .env.example .env   # add OPENAI_API_KEY / ANTHROPIC_API_KEY, or leave empty for mock mode
npm start              # ws://localhost:8787

# 2. Frontend (terminal 2, repo root)
npm install
npm run dev            # http://localhost:3000
```

Open http://localhost:3000, click **Try it live**, allow the microphone, and speak a sentence like *"The echocardiogram shows mild stenosis, so we'll start a statin for your hyperlipidemia."*

`npm run smoke` (inside `server/`) runs an end-to-end pipeline test: connect → audio chunk → caption + jargon back.

## Deploying

The repo is two independently deployable services:

| Service | Where | Config |
|---|---|---|
| Next.js frontend (repo root) | **Vercel** | Set `NEXT_PUBLIC_WS_URL` to the deployed backend, e.g. `wss://your-app.up.railway.app` |
| WebSocket server (`server/`) | **Railway** | Set root directory to `server/`; add `OPENAI_API_KEY` (+ optional `ANTHROPIC_API_KEY`). Railway injects `PORT`. |

They're split because Vercel's serverless functions can't hold long-lived WebSocket connections; a small always-on Node process on Railway can.

## What I'd do differently at scale

- **Privacy first:** a HIPAA-compliant transcription vendor (or on-device `whisper.cpp`) with a BAA, end-to-end encryption, and no third-party API transit for audio.
- **Accuracy:** Whisper mis-transcribes medical terms; before trusting this clinically I'd add a medical-domain ASR model and confidence flagging so uncertain captions are visibly marked rather than presented as fact.
- **Streaming ASR:** replace the 3-second chunk cycle with a true streaming transcription API for lower latency and correct mid-sentence handling.
- **Speaker diarization** (who said what), sessions with encrypted persistence and consent flows, and clinical review of the glossary content.

## Future work (out of scope for MVP)

Multi-speaker diarization · accounts/persistence · HIPAA compliance · native mobile app.

---

*Portfolio prototype by [armanS19](https://github.com/armanS19). Not medical advice.*
