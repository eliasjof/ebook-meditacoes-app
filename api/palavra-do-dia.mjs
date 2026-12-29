import { vaticanNewsApiHandler } from "../server/vaticanNews.mjs";

export default async function handler(req, res) {
  return vaticanNewsApiHandler(req, res);
}
