import { ttsApiHandler } from "../server/tts.mjs";

export default async function handler(req, res) {
  return ttsApiHandler(req, res);
}
