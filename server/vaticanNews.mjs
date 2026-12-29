import { decodeHTML } from "entities";

const SITE = "https://www.vaticannews.va";

export const DAILY_START_DATE = "2026-12-28";

export const VATICAN_NEWS_PATHS = {
  pt: "palavra-do-dia",
  it: "vangelo-del-giorno-e-parola-del-giorno"
};

const LABELS = {
  pt: "Palavra do dia",
  it: "Parola del giorno"
};

const VALID_LANGS = new Set(["pt", "it"]);

function isValidDate(date) {
  return typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date);
}

function cleanInlineHtml(html) {
  return decodeHTML(
    html
      .replace(/<br\s*\/?>/gi, " ")
      .replace(/<\/?[^>]+>/g, " ")
  )
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function mergeVerseNumbers(paragraphs) {
  const result = [];
  for (let index = 0; index < paragraphs.length; index += 1) {
    const paragraph = paragraphs[index];
    if (/^\d+$/.test(paragraph)) {
      const next = paragraphs[index + 1];
      if (next && !/^\d+$/.test(next)) {
        result.push(`${paragraph}. ${next}`);
        index += 1;
      }
      continue;
    }
    result.push(paragraph);
  }
  return result;
}

function parseParagraphBlocks(html) {
  const blocks = [];
  const regex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
  let match;
  while ((match = regex.exec(html)) !== null) {
    const inner = match[1];
    const headingMatch = inner.match(
      /^\s*<(?:b|strong)[^>]*>\s*<(?:u|i|em|b|strong)[^>]*>\s*([^<]+?)\s*<\/(?:u|i|em|b|strong)>\s*<\/(?:b|strong)>\s*$/i
    );
    const text = cleanInlineHtml(inner);
    if (!text) continue;
    blocks.push({
      text,
      heading: headingMatch ? cleanInlineHtml(headingMatch[1]) : null
    });
  }
  return blocks;
}

const BOOK_NAMES = {
  pt: {
    mt: "Mateus",
    mc: "Marcos",
    lc: "Lucas",
    jo: "João",
    at: "Atos",
    sl: "Salmos",
    ap: "Apocalipse",
    rm: "Romanos"
  },
  it: {
    mt: "Matteo",
    mc: "Marco",
    lc: "Luca",
    gv: "Giovanni",
    at: "Atti",
    sl: "Salmi",
    ap: "Apocalisse",
    rm: "Romani"
  }
};

function splitLongParagraph(text, maxLength = 520) {
  if (text.length <= maxLength) return [text];
  const sentences = text.split(/(?<=[.!?…])\s+(?=[«"“(]?[A-ZÀ-Ý])/u);
  if (sentences.length <= 1) return [text];
  const parts = [];
  let current = "";
  for (const raw of sentences) {
    const sentence = raw.trim();
    if (!sentence) continue;
    if (current && current.length + 1 + sentence.length > maxLength) {
      parts.push(current);
      current = sentence;
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }
  if (current) parts.push(current);
  return parts.length ? parts : [text];
}

function expandParagraphs(paragraphs) {
  const result = [];
  for (const paragraph of paragraphs) {
    let body = paragraph;
    const headingWithBody =
      paragraph.match(
        /^((?:[1-3]\s*)?[A-ZÀ-Ý][a-zà-ü]{0,3}\.?\s*\d+\s*[,:]\s*\d+(?:\s*[-–]\s*\d+)?\s+Dal Vangelo secondo [A-ZÀ-Ý][a-zà-ü]+)\s+(.+)$/u
      ) ||
      paragraph.match(
        /^(Dal Vangelo secondo [A-ZÀ-Ý][a-zà-ü]+\s+(?:[1-3]\s*)?[A-ZÀ-Ý][a-zà-ü]{0,3}\.?\s*\d+\s*[,:]\s*\d+(?:\s*[-–]\s*\d+)?)\s+(.+)$/u
      );
    if (headingWithBody) {
      result.push(headingWithBody[1]);
      body = headingWithBody[2];
    }
    result.push(...splitLongParagraph(body));
  }
  return result;
}

function extractParagraphs(html) {
  const paragraphs = mergeVerseNumbers(
    parseParagraphBlocks(html).map((block) => block.text)
  );
  return expandParagraphs(paragraphs);
}

function extractSectionParts(html, sectionTitle) {
  const blocks = parseParagraphBlocks(html);
  const parts = [];
  let currentTitle = sectionTitle;
  let currentParagraphs = [];

  const flush = () => {
    const paragraphs = expandParagraphs(
      mergeVerseNumbers(currentParagraphs)
    );
    if (paragraphs.length) {
      parts.push({ title: currentTitle, paragraphs });
    }
    currentParagraphs = [];
  };

  let sawHeading = false;
  for (const block of blocks) {
    if (block.heading) {
      sawHeading = true;
      const hasContent = currentParagraphs.length > 0;
      if (hasContent || currentTitle !== sectionTitle) flush();
      currentTitle = block.heading;
      continue;
    }
    currentParagraphs.push(block.text);
  }
  flush();

  if (!parts.length) return [];
  if (!sawHeading) return parts;
  return parts;
}

function sectionSlug(title, used) {
  const lower = title.toLowerCase();
  let base = "section";
  if (/vangelo|evangelho/.test(lower)) base = "gospel";
  else if (/salmo/.test(lower)) base = "psalm";
  else if (/lettura|leitura/.test(lower)) base = "reading";
  else if (/parole dei papi|palavras dos papas|commento|comentario/.test(lower))
    base = "commentary";
  let slug = base;
  let suffix = 2;
  while (used.has(slug)) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
  used.add(slug);
  return slug;
}

function extractGospelRef(sections, lang) {
  const gospel = sections.find((section) => section.slug === "gospel");
  if (!gospel) return "";
  const head = gospel.paragraphs.slice(0, 4);
  let book = "";
  const refPattern =
    /\b\d+\s*[,:]\s*\d+(?:\s*[-–—]\s*\d+)?(?:\s*[.,;:]\s*\d+(?:\s*[-–—]\s*\d+)?)*/u;
  let ref = "";

  for (const paragraph of head) {
    const match = paragraph.match(/(?:segundo|secondo)\s+([A-ZÀ-Ý][\p{L}]+)/u);
    if (match) {
      book = match[1];
      break;
    }
  }
  for (const paragraph of head) {
    const match = paragraph.match(refPattern);
    if (match) {
      ref = match[0].replace(/\s+/g, "").replace(/[–—]/g, "-");
      break;
    }
  }
  if (!book) {
    for (const paragraph of head) {
      const match = paragraph.match(
        /\b([1-3]?\s?[A-ZÀ-Ý][a-zà-ü]{0,3}\.?)\s*\d+\s*[,:]\s*\d+/u
      );
      if (!match) continue;
      const key = match[1].replace(/[.\s]/g, "").toLowerCase();
      const mapped = (BOOK_NAMES[lang] || BOOK_NAMES.pt)[key];
      if (mapped) {
        book = mapped;
        break;
      }
    }
  }
  if (book && ref) return `${book} ${ref}`;
  if (book) return book;
  if (ref) return ref;
  return gospel.paragraphs[0]?.slice(0, 80) ?? "";
}

function parseDayHtml(html, { date, lang, sourceUrl }) {
  const titleMatch = html.match(/<h1[^>]*class="[^"]*content__innerTitle[^"]*"[^>]*>([\s\S]*?)<\/h1>/i);
  const liturgicalMatch = html.match(
    /class="indicazioneLiturgica"[^>]*>\s*<span[^>]*>([\s\S]*?)<\/span>/i
  );
  const audioMatch = html.match(/<audio[^>]+src="([^"]+)"/i);

  let liturgicalDay = liturgicalMatch ? cleanInlineHtml(liturgicalMatch[1]) : "";
  liturgicalDay = liturgicalDay.replace(
    /^(?:segunda|terça|quarta|quinta|sexta)-feira,\s*|^(?:sábado|domingo),\s*|^(?:lunedì|martedì|mercoledì|giovedì|venerdì|sabato|domenica),\s*/i,
    ""
  );

  const sections = [];
  const usedSlugs = new Set();
  const sectionRegex =
    /<section[^>]*class="[^"]*section--isStatic[^"]*"[^>]*>([\s\S]*?)<\/section>/gi;
  let match;
  while ((match = sectionRegex.exec(html)) !== null) {
    const block = match[1];
    const headingMatch = block.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i);
    const bodyMatch = block.match(
      /<div[^>]*class="[^"]*section__content[^"]*"[^>]*>([\s\S]*?)<\/div>/i
    );
    if (!headingMatch || !bodyMatch) continue;
    const title = cleanInlineHtml(headingMatch[1]);
    if (!title) continue;
    const parts = extractSectionParts(bodyMatch[1], title);
    for (const part of parts) {
      if (!part.paragraphs.length) continue;
      sections.push({
        slug: sectionSlug(part.title, usedSlugs),
        title: part.title,
        paragraphs: part.paragraphs
      });
    }
  }

  if (!sections.length) return null;

  return {
    date,
    lang,
    sourceName: "Vatican News",
    sourceLabel: LABELS[lang],
    sourceUrl,
    pageTitle: titleMatch ? cleanInlineHtml(titleMatch[1]) : LABELS[lang],
    liturgicalDay,
    gospelRef: extractGospelRef(sections, lang),
    audioUrl: audioMatch ? audioMatch[1] : "",
    sections
  };
}

export async function fetchVaticanNewsDay(date, lang = "pt") {
  if (!isValidDate(date) || !VALID_LANGS.has(lang)) return null;
  const [year, month, day] = date.split("-");
  const sourceUrl = `${SITE}/${lang}/${VATICAN_NEWS_PATHS[lang]}/${year}/${month}/${day}.html`;
  try {
    const response = await fetch(sourceUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; CMVMeditacoes/1.0; +https://www.villaregia.org)",
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": lang === "it" ? "it-IT,it;q=0.9" : "pt-BR,pt;q=0.9"
      }
    });
    if (!response.ok) return null;
    const html = await response.text();
    return parseDayHtml(html, { date, lang, sourceUrl });
  } catch {
    return null;
  }
}

function dateRange(from, to) {
  const start = new Date(`${from}T12:00:00Z`);
  const end = new Date(`${to}T12:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return [];
  if (start.getTime() > end.getTime()) return [];
  const dates = [];
  const cursor = new Date(start);
  while (cursor.getTime() <= end.getTime() && dates.length < 31) {
    dates.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return dates;
}

export async function fetchVaticanNewsRange(from, to, lang = "pt") {
  const dates = dateRange(from, to);
  const entries = [];
  for (let index = 0; index < dates.length; index += 5) {
    const batch = dates.slice(index, index + 5);
    const results = await Promise.all(
      batch.map((date) => fetchVaticanNewsDay(date, lang))
    );
    for (const entry of results) {
      if (entry) entries.push(entry);
    }
  }
  return entries.sort((a, b) => a.date.localeCompare(b.date));
}

export async function vaticanNewsApiHandler(req, res) {
  if (req.method && req.method !== "GET") {
    res.statusCode = 405;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ error: "Method not allowed" }));
    return;
  }

  const url = new URL(req.url || "/", "http://localhost");
  const langParam = url.searchParams.get("lang");
  const lang = VALID_LANGS.has(langParam || "") ? langParam : "pt";
  const date = url.searchParams.get("date");
  const from = url.searchParams.get("from");
  const to = url.searchParams.get("to");

  let payload;
  if (isValidDate(date)) {
    const entry = await fetchVaticanNewsDay(date, lang);
    payload = { entry };
  } else if (isValidDate(from) && isValidDate(to)) {
    const entries = await fetchVaticanNewsRange(from, to, lang);
    payload = { entries };
  } else {
    const today = new Date().toISOString().slice(0, 10);
    const entries = await fetchVaticanNewsRange(today, today, lang);
    payload = { entries };
  }

  res.statusCode = 200;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
  res.end(JSON.stringify(payload));
}
