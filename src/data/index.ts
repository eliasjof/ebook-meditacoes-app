import { computed, ref, shallowRef } from "vue";
import type {
  Meditation,
  MeditationSection,
  Paragraph,
  SourceInfo,
  WeekInfo
} from "../types";

export type Language = "pt" | "it";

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
    title: getText(section.title, "it"),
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
    description: getText(week.description, lang)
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

// Reactive state
const currentLanguage = ref<Language>("pt");
const currentData = shallowRef<MultiLangData | null>(null);
const currentWeeks = shallowRef<WeekInfo[]>([]);
const currentMeditations = shallowRef<Meditation[]>([]);
const currentMeditationsById = shallowRef<Map<string, Meditation>>(new Map());
const currentMeditationsByWeek = shallowRef<Array<{ number: number; days: Meditation[] }>>([]);

function applyData(data: MultiLangData, lang: Language): void {
  currentData.value = data;
  currentWeeks.value = data.weeks.map((w) => normalizeWeek(w, lang));
  currentMeditations.value = data.days.map((day) => normalizeDay(day, lang));
  currentMeditationsById.value = new Map(
    currentMeditations.value.map((meditation) => [meditation.id, meditation])
  );
  currentMeditationsByWeek.value = currentWeeks.value.map((week) => ({
    ...week,
    days: currentMeditations.value.filter((meditation) => meditation.week === week.number)
  }));
}

export async function initializeData(lang: Language = "pt"): Promise<void> {
  const data = await loadData();
  currentLanguage.value = lang;
  applyData(data, lang);
}

export async function setLanguage(lang: Language): Promise<void> {
  if (lang === currentLanguage.value) return;
  currentLanguage.value = lang;
  const data = await loadData();
  applyData(data, lang);
}

export function getLanguage(): Language {
  return currentLanguage.value;
}

export function getSource(): SourceInfo {
  if (!currentData.value) return {} as SourceInfo;
  return normalizeSource(currentData.value.source, currentLanguage.value);
}

export function getWeeks(): WeekInfo[] {
  return currentWeeks.value;
}

export function getMeditations(): Meditation[] {
  return currentMeditations.value;
}

export function getMeditationsById(): Map<string, Meditation> {
  return currentMeditationsById.value;
}

export function getMeditationsByWeek(): Array<{ number: number; days: Meditation[] }> {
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