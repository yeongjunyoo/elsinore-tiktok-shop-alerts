#!/usr/bin/env node
/**
 * Elsinore Pro Webhook Receiver (Node 20+, zero dependencies).
 * Verifies X-Elsinore-Signature (HMAC-SHA256) and forwards events to Slack/Discord or stdout.
 *
 * Usage:
 *   ELSINORE_WEBHOOK_SECRET=els_... PORT=8787 node webhook-receiver/server.mjs
 */

import crypto from "node:crypto";
import http from "node:http";

const SECRET = process.env.ELSINORE_WEBHOOK_SECRET || "";
const PORT = Number(process.env.PORT || 8787);

function verifySignature(rawBody, header) {
  if (!SECRET) return true;
  if (!header) return false;
  const expected = crypto.createHmac("sha256", SECRET).update(rawBody).digest("hex");
  const got = header.replace(/^sha256=/i, "").trim();
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(got, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

const server = http.createServer((req, res) => {
  if (req.method !== "POST") {
    res.writeHead(405).end("Method Not Allowed");
    return;
  }
  const chunks = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => {
    const raw = Buffer.concat(chunks);
    const sig = req.headers["x-elsinore-signature"];
    if (!verifySignature(raw, typeof sig === "string" ? sig : "")) {
      res.writeHead(401).end("Invalid signature");
      return;
    }
    try {
      const payload = JSON.parse(raw.toString("utf8"));
      console.log("[elsinore-webhook]", JSON.stringify(payload));
      res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({ ok: true }));
    } catch {
      res.writeHead(400).end("Invalid JSON");
    }
  });
});

server.listen(PORT, () => {
  console.log(`Elsinore webhook receiver listening on http://127.0.0.1:${PORT}`);
});
