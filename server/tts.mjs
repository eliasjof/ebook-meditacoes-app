import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

const VOICES = {
  pt: "pt-BR-FranciscaNeural",
  it: "it-IT-ElsaNeural"
};

const MAX_TEXT_LENGTH = 600;

function escapeXml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

export async function ttsApiHandler(req, res) {
  if (req.method && req.method !== "GET") {
    res.setHeader("Allow", "GET");
    sendJson(res, 405, { error: "Method not allowed" });
    return;
  }

  const url = new URL(req.url || "/", "http://localhost");
  const langParam = url.searchParams.get("lang");
  const lang = langParam === "it" ? "it" : langParam === "pt" ? "pt" : null;
  const text = (url.searchParams.get("text") || "").replace(/\s+/g, " ").trim();
  if (!lang || !text || text.length > MAX_TEXT_LENGTH) {
    sendJson(res, 400, { error: "Invalid lang or text" });
    return;
  }

  let audio = null;
  let lastError = null;
  for (let attempt = 0; attempt < 2 && !audio; attempt += 1) {
    let tts = null;
    try {
      tts = new MsEdgeTTS({
        connectionTimeoutMs: 8000,
        synthesisTimeoutMs: 15000
      });
      await tts.setMetadata(
        VOICES[lang],
        OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3
      );
      const { audioStream } = tts.toStream(escapeXml(text));
      const chunks = [];
      for await (const chunk of audioStream) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      const result = Buffer.concat(chunks);
      if (result.length) audio = result;
    } catch (error) {
      lastError = error;
    } finally {
      try {
        tts?.close();
      } catch {
        // Socket already closed.
      }
    }
  }
  if (!audio) {
    sendJson(res, 502, {
      error: "TTS unavailable",
      detail: lastError instanceof Error ? lastError.message : undefined
    });
    return;
  }
  res.statusCode = 200;
  res.setHeader("Content-Type", "audio/mpeg");
  res.setHeader("Content-Length", String(audio.length));
  res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  res.end(audio);
}
