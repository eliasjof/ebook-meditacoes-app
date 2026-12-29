import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  DAILY_START_DATE,
  fetchVaticanNewsRange
} from "../server/vaticanNews.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outputPath = resolve(__dirname, "../src/data/vatican_news_seed.json");

function todayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const from = process.argv[2] || DAILY_START_DATE;
const to = process.argv[3] || todayISO();

if (from > to) {
  console.error(`Invalid range: ${from} > ${to}`);
  process.exit(1);
}

const seed = { pt: {}, it: {} };

for (const lang of ["pt", "it"]) {
  const entries = await fetchVaticanNewsRange(from, to, lang);
  for (const entry of entries) {
    seed[lang][entry.date] = entry;
  }
  console.log(
    `${lang.toUpperCase()}: ${entries.length} day(s) ${from}..${to} — ${entries
      .map((entry) => entry.date)
      .join(", ")}`
  );
}

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, `${JSON.stringify(seed, null, 2)}\n`, "utf8");
console.log(`Wrote ${outputPath}`);
