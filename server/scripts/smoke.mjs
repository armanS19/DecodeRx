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
  ws.send(Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 0x00, 0x01, 0x02, 0x03]));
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
