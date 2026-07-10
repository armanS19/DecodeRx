/**
 * End-to-end smoke test for the WebSocket pipeline.
 * Connects, sends a fake binary "audio chunk", and expects a caption back.
 * Run the server first (npm start), then: npm run smoke
 */
import WebSocket from "ws";

const url = process.env.WS_URL ?? "ws://localhost:8787";
const ws = new WebSocket(url);

const timeout = setTimeout(() => {
  console.error("SMOKE FAIL: no caption received within 10s");
  process.exit(1);
}, 10_000);

ws.on("open", () => {
  console.log(`connected to ${url}`);
  ws.send(JSON.stringify({ type: "start", mimeType: "audio/webm" }));
  // Large enough to clear the server's silence/min-size guard (1KB).
  ws.send(Buffer.alloc(4096, 0x5a));
});

ws.on("message", (data) => {
  const msg = JSON.parse(data.toString());
  console.log("received:", msg);
  if (msg.type === "caption") {
    console.log("SMOKE PASS: caption round-trip works");
    clearTimeout(timeout);
    ws.close();
    process.exit(0);
  }
  if (msg.type === "error") {
    console.error("SMOKE FAIL: server error:", msg.message);
    process.exit(1);
  }
});

ws.on("error", (err) => {
  console.error("SMOKE FAIL:", err.message);
  process.exit(1);
});
