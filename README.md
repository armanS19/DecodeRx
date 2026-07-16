# Decode Rx

**Real-time medical-appointment captioning that decodes clinical jargon into plain English**

[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![Vercel](https://img.shields.io/badge/Frontend-Vercel-black?style=flat-square&logo=vercel)](https://vercel.com/)
[![Railway](https://img.shields.io/badge/Backend-Railway-0B0D0E?style=flat-square&logo=railway)](https://railway.app/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE)

<!-- TODO: Add demo GIF/screenshot once deployed -->
<!-- ![Decode Rx Demo](./public/demo.gif) -->

## About

Decode Rx transcribes a medical appointment live, and the moment a doctor says something like "hypertension" or "stenosis," the term gets a quiet amber underline with a one-sentence plain-English explanation underneath — no interrupting the conversation, no googling in the parking lot afterward. Built for Deaf and hard-of-hearing patients, and for anyone who has nodded along at an appointment without fully following what was said. See [DESIGN.md](DESIGN.md) for the full visual/interaction spec ("The Resolve").

**It is not** a diagnostic tool, a medical device, or medical advice — it never interprets results or recommends treatment, and if an explanation here ever conflicts with your clinician, trust your clinician.

## Features

- **Live captioning** — speech transcribed and rendered on screen within seconds, via OpenAI Whisper
- **Deterministic jargon glossary** — ~200 curated medical terms matched instantly, zero API latency
- **LLM jargon fallback** — Claude Haiku catches terms the glossary misses, on a per-sentence basis with per-term caching to control cost
- **The Resolve UI** — jargon terms get an amber highlight sweep that settles into a dotted underline, with an accessible tooltip on hover/focus/tap
- **Take-home session summary** — every term decoded during the appointment, collected into a single screenshot-ready card
- **Privacy by design** — audio is held in memory only and never written to disk, a database, or logs; no accounts, no history

## Tech Stack

| Category | Technologies |
|----------|-------------|
| Frontend | Next.js 15 (App Router), React 19, TypeScript, TailwindCSS 4 |
| Realtime backend | Node.js, `ws` WebSocket server, `tsx` |
| Speech-to-text | OpenAI Whisper API |
| Jargon fallback | Anthropic Claude (Haiku) |
| Deployment | Vercel (frontend) · Railway (WebSocket backend) |

## Getting Started

### Prerequisites

- Node.js 20+
- npm
- OpenAI API key (for real transcription — omit to run in scripted mock mode)
- Anthropic API key (optional, enables the LLM jargon fallback)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/armanS19/DecodeRx.git
cd DecodeRx
```

2. Install frontend dependencies:
```bash
npm install
```

3. Install backend dependencies:
```bash
cd server
npm install
cd ..
```

4. Create `server/.env` with your environment variables (see below)

5. Run the backend (terminal 1):
```bash
cd server
npm start               # ws://localhost:8787
```

6. Run the frontend (terminal 2, repo root):
```bash
npm run dev              # http://localhost:3000
```

7. Open [http://localhost:3000](http://localhost:3000), click **Try it live**, allow the microphone, and speak a sentence like *"The echocardiogram shows mild stenosis, so we'll start a statin for your hyperlipidemia."*

## Environment Variables

Frontend — create a `.env.local` file in the root directory:

```env
# WebSocket backend URL
NEXT_PUBLIC_WS_URL=ws://localhost:8787
```

Backend — create a `.env` file inside `server/`:

```env
# Speech-to-text (omit to run in scripted mock mode)
OPENAI_API_KEY=your-openai-api-key

# LLM jargon fallback (optional — glossary-only detection works without it)
ANTHROPIC_API_KEY=your-anthropic-api-key

# Port the WebSocket server listens on (Railway injects this automatically)
PORT=8787
```

## Project Structure

```
DecodeRx/
├── app/                    # Next.js App Router pages (marketing site + /session)
├── components/             # React UI components (marketing + session)
├── lib/                    # Client-side hooks and the shared WS protocol
├── server/                 # Node.js WebSocket backend
│   └── src/
│       ├── index.ts        # WS server entry point
│       ├── transcribe.ts   # Whisper integration + mock mode
│       ├── jargon.ts       # Deterministic glossary matcher
│       ├── claude.ts       # Claude LLM jargon fallback
│       └── glossary.json   # ~200 medical terms and plain-English definitions
└── DESIGN.md               # Visual identity and interaction spec
```

## Deploying

The repo is two independently deployable services — split because Vercel's serverless functions can't hold long-lived WebSocket connections, while a small always-on Node process on Railway can:

| Service | Where | Config |
|---|---|---|
| Next.js frontend (repo root) | **Vercel** | Set `NEXT_PUBLIC_WS_URL` to the deployed backend, e.g. `wss://your-app.up.railway.app` |
| WebSocket server (`server/`) | **Railway** | Set root directory to `server/`; add `OPENAI_API_KEY` (+ optional `ANTHROPIC_API_KEY`). Railway injects `PORT`. |

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

*Portfolio prototype by [armanS19](https://github.com/armanS19). Not medical advice.*
