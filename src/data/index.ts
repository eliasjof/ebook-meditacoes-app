import { computed, ref, shallowRef } from "vue";
import type {
  Meditation,
  MeditationSection,
  MeditationSource,
  Paragraph,
  SourceInfo,
  WeekInfo
} from "../types";
import { addDays, formatShortDate, localISODate, parseLocalDate } from "../utils/date";
import seedExternalRaw from "./vatican_news_seed.json";

export type Language = "pt" | "it";

export const DAILY_WEEK = 6;
export const DAILY_START_DATE = "2026-12-28";
// Days bundled with pre-recorded Edge TTS narration (used when the official
// Vatican News audio cannot be loaded, e.g. offline).
export const PRE_RECORDED_DAILY_DATES = new Set(["2026-12-28", "2026-12-29"]);
const DAILY_CACHE_KEY = "cmv-vatican-cache-v1";
const PRAYER_DONOR_DAY_ID = "2026-12-01-01";
const DAILY_SOURCE_NAME = "Vatican News";
const MAX_CACHED_DAYS = 180;

interface ExternalSectionRaw {
  slug: string;
  title: string;
  paragraphs: string[];
}

export interface ExternalMeditationRaw {
  date: string;
  lang?: Language;
  sourceName?: string;
  sourceLabel?: string;
  sourceUrl: string;
  pageTitle?: string;
  liturgicalDay?: string;
  gospelRef?: string;
  audioUrl?: string;
  sections: ExternalSectionRaw[];
}

type ExternalDayMap = Record<string, ExternalMeditationRaw>;
type ExternalStore = Record<Language, ExternalDayMap>;

// Helper to get bilingual text
function getText<T>(obj: { it: T; pt: T } | T, lang: Language): T {
  if (obj && typeof obj === "object" && "it" in obj && "pt" in obj) {
    return (obj as { it: T; pt: T })[lang];
  }
  return obj as T;
}

// Helper to get bilingual paragraphs
function getParagraphs(obj: { it: string[]; pt: string[] } | string[], lang: Language): Paragraph[] {
  const texts = getText(obj, lang);
  return texts.map((text) => ({ kind: "text" as const, text }));
}

interface MultiLangSection {
  number: number;
  slug: string;
  title: { it: string; pt: string };
  paragraphs: { it: string[]; pt: string[] };
  list?: { it: string[]; pt: string[] };
}

interface MultiLangDay {
  id: string;
  date: string;
  weekday: { it: string; pt: string };
  day: number;
  month: number;
  dateLabel: { it: string; pt: string };
  title: { it: string; pt: string };
  week: number;
  season: "advent" | "christmas";
  gospelRef: { it: string; pt: string };
  excerpt: { it: string; pt: string };
  minutes: number;
  words: number;
  sections: MultiLangSection[];
}

interface MultiLangWeek {
  number: number;
  title: { it: string; pt: string };
  artwork: string;
  artworkTitle: { it: string; pt: string };
  artist: string;
  description: { it: string; pt: string };
}

interface MultiLangSource {
  title: { it: string; pt: string };
  subtitle: { it: string; pt: string };
  publisher: { it: string; pt: string };
  copyright: string;
  website: string;
  pdf: { it: string; pt: string };
}

interface MultiLangData {
  source: MultiLangSource;
  weeks: MultiLangWeek[];
  days: MultiLangDay[];
}

let cachedData: MultiLangData | null = null;
let dataPromise: Promise<MultiLangData> | null = null;

function emptyExternalStore(): ExternalStore {
  const seed = seedExternalRaw as unknown as Partial<ExternalStore>;
  const cloneMap = (map?: ExternalDayMap): ExternalDayMap => {
    const result: ExternalDayMap = {};
    if (!map || typeof map !== "object") return result;
    for (const [date, entry] of Object.entries(map)) {
      if (!isValidExternalEntry(entry)) continue;
      result[date] = { ...entry, sections: entry.sections.map((s) => ({ ...s })) };
    }
    return result;
  };
  return {
    pt: cloneMap(seed.pt),
    it: cloneMap(seed.it)
  };
}

function isValidExternalEntry(raw: unknown): raw is ExternalMeditationRaw {
  if (!raw || typeof raw !== "object") return false;
  const entry = raw as Partial<ExternalMeditationRaw>;
  if (typeof entry.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(entry.date)) {
    return false;
  }
  if (entry.date < DAILY_START_DATE) return false;
  if (!Array.isArray(entry.sections)) return false;
  return entry.sections.some(
    (section) =>
      section &&
      typeof section.slug === "string" &&
      typeof section.title === "string" &&
      Array.isArray(section.paragraphs) &&
      section.paragraphs.some((paragraph) => typeof paragraph === "string" && paragraph.trim())
  );
}

function loadExternalStore(): ExternalStore {
  const store = emptyExternalStore();
  if (typeof window === "undefined") return store;
  try {
    const raw = window.localStorage.getItem(DAILY_CACHE_KEY);
    if (!raw) return store;
    const parsed = JSON.parse(raw) as { data?: Partial<ExternalStore> };
    const data = parsed?.data;
    if (!data || typeof data !== "object") return store;
    for (const lang of ["pt", "it"] as Language[]) {
      const source = data[lang];
      if (!source || typeof source !== "object") continue;
      for (const entry of Object.values(source)) {
        if (!isValidExternalEntry(entry)) continue;
        // Cached days overlay the bundled seed without discarding seed days
        // that the cache has not fetched yet.
        store[lang][entry.date] = {
          ...entry,
          lang,
          sections: entry.sections.map((section) => ({
            slug: section.slug,
            title: section.title,
            paragraphs: [...section.paragraphs]
          }))
        };
      }
    }
  } catch {
    // Corrupted cache: fall back to bundled seed data.
  }
  return store;
}

let externalStore: ExternalStore = loadExternalStore();

function persistExternalStore(): void {
  if (typeof window === "undefined") return;
  try {
    const trimmed: ExternalStore = { pt: {}, it: {} };
    for (const lang of ["pt", "it"] as Language[]) {
      const dates = Object.keys(externalStore[lang]).sort().slice(-MAX_CACHED_DAYS);
      for (const date of dates) {
        trimmed[lang][date] = externalStore[lang][date];
      }
    }
    window.localStorage.setItem(
      DAILY_CACHE_KEY,
      JSON.stringify({ version: 1, data: trimmed })
    );
  } catch {
    // Storage full or unavailable: fetched content still stays in memory.
  }
}

async function loadData(): Promise<MultiLangData> {
  if (cachedData) return cachedData;
  if (dataPromise) return dataPromise;

  dataPromise = (async () => {
    const mod = await import("./meditations_multilang.json");
    cachedData = mod.default as unknown as MultiLangData;
    return cachedData!;
  })();

  return dataPromise;
}

function normalizeSection(section: MultiLangSection, lang: Language): MeditationSection {
  return {
    number: section.number,
    slug: section.slug,
    title: getText(section.title, lang),
    label: getText(section.title, lang),
    paragraphs: getParagraphs(section.paragraphs, lang),
    list: section.list ? getParagraphs(section.list, lang).map(p => p.text) : undefined
  };
}

function normalizeDay(day: MultiLangDay, lang: Language): Meditation {
  return {
    id: day.id,
    date: day.date,
    weekday: getText(day.weekday, lang),
    day: day.day,
    month: day.month,
    dateLabel: getText(day.dateLabel, lang),
    title: getText(day.title, lang),
    week: day.week,
    season: day.season === "christmas" ? "natal" : "advento",
    gospelRef: getText(day.gospelRef, lang),
    excerpt: getText(day.excerpt, lang),
    minutes: day.minutes,
    words: day.words,
    sections: day.sections.map((s) => normalizeSection(s, lang))
  };
}

function normalizeWeek(week: MultiLangWeek, lang: Language): WeekInfo {
  return {
    number: week.number,
    title: getText(week.title, lang),
    titlePt: getText(week.title, "pt"),
    artwork: week.artwork,
    artworkTitle: getText(week.artworkTitle, lang),
    artist: week.artist,
    description: getText(week.description, lang),
    kind: "advent"
  };
}

function dailyWeekInfo(lang: Language): WeekInfo {
  return {
    number: DAILY_WEEK,
    title: lang === "it" ? "Parola del giorno" : "Palavra do dia",
    titlePt: "Palavra do dia",
    artwork: "christmas.webp",
    artworkTitle: lang === "it" ? "Natività" : "Natal",
    artist: "Vatican News",
    description:
      lang === "it"
        ? "Letture e commento quotidiani di Vatican News per il Tempo di Natale e il Tempo Ordinario."
        : "Leituras e comentário diários do Vatican News para o Tempo do Natal e o Tempo Comum.",
    kind: "daily"
  };
}

function normalizeSource(source: MultiLangSource, lang: Language): SourceInfo {
  return {
    title: getText(source.title, lang),
    subtitle: getText(source.subtitle, lang),
    publisher: getText(source.publisher, lang),
    copyright: source.copyright,
    website: source.website,
    pdf: getText(source.pdf, lang)
  };
}

function weekdayLabel(date: string, lang: Language): string {
  const formatted = new Intl.DateTimeFormat(lang === "it" ? "it-IT" : "pt-BR", {
    weekday: "long"
  }).format(parseLocalDate(date));
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

function inferSeason(date: string): "natal" | "tempo-comum" {
  const monthDay = date.slice(5);
  return monthDay >= "12-28" || monthDay <= "01-10" ? "natal" : "tempo-comum";
}

function countWords(texts: string[]): number {
  return texts.reduce((total, text) => {
    const words = text.trim().match(/\S+/g);
    return total + (words ? words.length : 0);
  }, 0);
}

function donorPrayerSections(
  core: MultiLangData | null,
  lang: Language
): { opening?: MultiLangSection; closing?: MultiLangSection } {
  const donor = core?.days.find((day) => day.id === PRAYER_DONOR_DAY_ID);
  if (!donor) return {};
  return {
    opening: donor.sections.find((section) => section.slug === "preparation"),
    closing: donor.sections.find((section) => section.slug === "closing_prayer")
  };
}

function railParagraphs(texts: string[]): Paragraph[] {
  return texts.map((text) => ({ kind: "text" as const, text }));
}

export function hasPrerecordedDailyAudio(date: string): boolean {
  return PRE_RECORDED_DAILY_DATES.has(date);
}

const REFERENCE_ONLY = /^\s*\d+\s*[,:]\s*\d+(?:\s*[-–—]\s*\d+)?(?:\s*[.,;:]\s*\d+(?:\s*[-–—]\s*\d+)?)*\s*$/u;

function cleanScriptureParagraph(text: string): string {
  return text.replace(/^\s*\d{1,3}\.\s+/u, "").trim();
}

function isScriptureSection(slug: string): boolean {
  return (
    slug === "reading" ||
    slug.startsWith("reading-") ||
    slug === "psalm" ||
    slug === "gospel" ||
    slug.startsWith("gospel-")
  );
}

function isReferenceOnly(text: string): boolean {
  return REFERENCE_ONLY.test(text);
}

function normalizeExternalDay(
  raw: ExternalMeditationRaw,
  lang: Language,
  core: MultiLangData | null
): Meditation {
  const date = raw.date;
  const [year, month, day] = date.split("-").map(Number);
  const sections: MeditationSection[] = [];
  const donor = donorPrayerSections(core, lang);

  if (donor.opening) {
    sections.push({
      number: sections.length + 1,
      slug: "preparation",
      title: getText(donor.opening.title, lang),
      label: getText(donor.opening.title, lang),
      paragraphs: getParagraphs(donor.opening.paragraphs, lang),
      audioDayId: PRAYER_DONOR_DAY_ID
    });
  }

  for (const section of raw.sections) {
    if (!section.paragraphs.some((paragraph) => paragraph.trim())) continue;
    const scripture = isScriptureSection(section.slug);
    sections.push({
      number: sections.length + 1,
      slug: section.slug,
      title: section.title,
      label: section.title,
      paragraphs: railParagraphs(
        section.paragraphs
          .map((paragraph) =>
            scripture ? cleanScriptureParagraph(paragraph) : paragraph.trim()
          )
          .filter(
            (paragraph) =>
              paragraph.trim().length > 0 &&
              !(scripture && isReferenceOnly(paragraph))
          )
      )
    });
  }

  if (donor.closing) {
    sections.push({
      number: sections.length + 1,
      slug: "closing_prayer",
      title: getText(donor.closing.title, lang),
      label: getText(donor.closing.title, lang),
      paragraphs: getParagraphs(donor.closing.paragraphs, lang),
      audioDayId: PRAYER_DONOR_DAY_ID
    });
  }

  const commentary =
    raw.sections.find((section) => section.slug === "commentary") ??
    raw.sections[raw.sections.length - 1];
  const rawExcerpt = commentary?.paragraphs[0] ?? "";
  const excerpt =
    rawExcerpt.length > 220 ? `${rawExcerpt.slice(0, 217).trimEnd()}…` : rawExcerpt;
  const allParagraphs = sections.flatMap((section) =>
    section.paragraphs.map((paragraph) => paragraph.text)
  );
  const words = countWords(allParagraphs);
  const minutes = Math.max(1, Math.round(words / 170));
  const source: MeditationSource = {
    id: "vaticannews",
    name: raw.sourceName || DAILY_SOURCE_NAME,
    label: raw.sourceLabel || (lang === "it" ? "Parola del giorno" : "Palavra do dia"),
    url: raw.sourceUrl
  };

  return {
    id: `vatican-${date}`,
    date,
    weekday: weekdayLabel(date, lang),
    day,
    month,
    dateLabel: formatShortDate(date, lang),
    title:
      (raw.liturgicalDay || "").trim() ||
      (raw.pageTitle || "").trim() ||
      source.label,
    week: DAILY_WEEK,
    season: inferSeason(date),
    gospelRef: raw.gospelRef || source.label,
    excerpt,
    minutes,
    words,
    sections,
    source,
    audioUrl:
      raw.audioUrl && /^https?:\/\//i.test(raw.audioUrl)
        ? raw.audioUrl
        : undefined
  };
}

// Reactive state
const currentLanguage = ref<Language>("pt");
const currentCoreData = shallowRef<MultiLangData | null>(null);
const currentWeeks = shallowRef<WeekInfo[]>([]);
const currentMeditations = shallowRef<Meditation[]>([]);
const currentMeditationsById = shallowRef<Map<string, Meditation>>(new Map());
const currentMeditationsByWeek = shallowRef<Array<WeekInfo & { days: Meditation[] }>>([]);
const refreshInFlight = new Map<string, Promise<void>>();

function rebuildMeditations(): void {
  const core = currentCoreData.value;
  if (!core) return;
  const lang = currentLanguage.value;
  const coreMeditations = core.days.map((day) => normalizeDay(day, lang));
  const externalMeditations = Object.values(externalStore[lang])
    .filter(isValidExternalEntry)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((entry) => normalizeExternalDay(entry, lang, core));

  currentMeditations.value = [...coreMeditations, ...externalMeditations].sort(
    (a, b) => a.date.localeCompare(b.date)
  );
  currentMeditationsById.value = new Map(
    currentMeditations.value.map((meditation) => [meditation.id, meditation])
  );
  currentMeditationsByWeek.value = currentWeeks.value.map((week) => ({
    ...week,
    days: currentMeditations.value.filter((meditation) => meditation.week === week.number)
  }));
}

function applyData(data: MultiLangData, lang: Language): void {
  currentCoreData.value = data;
  currentWeeks.value = [
    ...data.weeks.map((week) => normalizeWeek(week, lang)),
    dailyWeekInfo(lang)
  ];
  rebuildMeditations();
}

function addExternalMeditations(entries: ExternalMeditationRaw[], lang: Language): void {
  let changed = false;
  for (const entry of entries) {
    if (!isValidExternalEntry(entry)) continue;
    const sanitized: ExternalMeditationRaw = {
      ...entry,
      lang,
      sections: entry.sections
        .filter(
          (section) =>
            section &&
            typeof section.slug === "string" &&
            typeof section.title === "string" &&
            Array.isArray(section.paragraphs)
        )
        .map((section) => ({
          slug: section.slug,
          title: section.title,
          paragraphs: section.paragraphs.filter(
            (paragraph) => typeof paragraph === "string"
          )
        }))
    };
    const previous = externalStore[lang][entry.date];
    if (previous && JSON.stringify(previous) === JSON.stringify(sanitized)) {
      continue;
    }
    externalStore[lang][entry.date] = sanitized;
    changed = true;
  }
  if (!changed) return;
  persistExternalStore();
  if (currentCoreData.value) rebuildMeditations();
}

export function refreshDailyMeditations(lang: Language = currentLanguage.value): Promise<void> {
  if (typeof window === "undefined" || typeof fetch === "undefined") {
    return Promise.resolve();
  }
  const today = localISODate(new Date());
  if (today < DAILY_START_DATE) return Promise.resolve();
  const recentStart = addDays(today, -13);
  const from = recentStart > DAILY_START_DATE ? recentStart : DAILY_START_DATE;
  const key = `${lang}:${from}:${today}`;
  const existing = refreshInFlight.get(key);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const base = (import.meta.env.BASE_URL || "/").replace(/\/?$/, "/");
      const url = `${base}api/palavra-do-dia?lang=${lang}&from=${from}&to=${today}`;
      const response = await fetch(url, {
        headers: { Accept: "application/json" }
      });
      if (!response.ok) return;
      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) return;
      const payload = (await response.json()) as {
        entries?: ExternalMeditationRaw[];
      };
      if (Array.isArray(payload?.entries)) {
        addExternalMeditations(payload.entries, lang);
      }
    } catch {
      // Offline or static hosting without the API: keep seed/cached days.
    } finally {
      refreshInFlight.delete(key);
    }
  })();

  refreshInFlight.set(key, promise);
  return promise;
}

export async function initializeData(lang: Language = "pt"): Promise<void> {
  const data = await loadData();
  currentLanguage.value = lang;
  applyData(data, lang);
  void refreshDailyMeditations(lang);
}

export async function setLanguage(lang: Language): Promise<void> {
  if (lang === currentLanguage.value) return;
  currentLanguage.value = lang;
  const data = await loadData();
  applyData(data, lang);
  void refreshDailyMeditations(lang);
}

export function getLanguage(): Language {
  return currentLanguage.value;
}

export function getSource(): SourceInfo {
  if (!currentCoreData.value) return {} as SourceInfo;
  return normalizeSource(currentCoreData.value.source, currentLanguage.value);
}

export function getWeeks(): WeekInfo[] {
  return currentWeeks.value;
}

export function getMeditations(): Meditation[] {
  return currentMeditations.value;
}

export function getCoreMeditations(): Meditation[] {
  return currentMeditations.value.filter((meditation) => meditation.week !== DAILY_WEEK);
}

export function getDailyMeditations(): Meditation[] {
  return currentMeditations.value.filter((meditation) => meditation.week === DAILY_WEEK);
}

export function getMeditationsById(): Map<string, Meditation> {
  return currentMeditationsById.value;
}

export function getMeditationsByWeek(): Array<WeekInfo & { days: Meditation[] }> {
  return currentMeditationsByWeek.value;
}

export function getTotalMeditations(): number {
  return currentMeditations.value.length;
}

export function getWeek(weekNumber: number): WeekInfo {
  return currentWeeks.value.find((week) => week.number === weekNumber) ?? currentWeeks.value[0];
}

export function getMeditation(id: string): Meditation | undefined {
  return currentMeditationsById.value.get(id);
}

export function getNextMeditation(id: string): Meditation | undefined {
  const index = currentMeditations.value.findIndex((meditation) => meditation.id === id);
  if (index === -1) return undefined;
  return currentMeditations.value[index + 1];
}

export function getPreviousMeditation(id: string): Meditation | undefined {
  const index = currentMeditations.value.findIndex((meditation) => meditation.id === id);
  if (index <= 0) return undefined;
  return currentMeditations.value[index - 1];
}

export function getWeekDays(weekNumber: number): Meditation[] {
  return currentMeditations.value.filter((meditation) => meditation.week === weekNumber);
}

export function getWeeksList(): WeekInfo[] {
  return currentWeeks.value;
}

export function getSourceInfo(): SourceInfo {
  return getSource();
}

// Composable for reactive access in components
export function useMeditations() {
  return {
    language: computed(() => currentLanguage.value),
    source: computed(() => getSource()),
    weeks: computed(() => getWeeks()),
    meditations: computed(() => getMeditations()),
    meditationsById: computed(() => getMeditationsById()),
    meditationsByWeek: computed(() => getMeditationsByWeek()),
    totalMeditations: computed(() => getTotalMeditations()),
    getWeek: getWeek,
    getMeditation: getMeditation,
    getNextMeditation: getNextMeditation,
    getPreviousMeditation: getPreviousMeditation,
    getWeekDays: getWeekDays,
    getWeeksList: getWeeksList,
    getSourceInfo: getSourceInfo,
  };
}
