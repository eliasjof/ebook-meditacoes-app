import { computed, reactive, ref, watch } from "vue";
import { setUILanguage } from "./language";
import { translate } from "./useI18n";
import {
  initializeData,
  getLanguage as getDataLanguage,
  setLanguage as setDataLanguage,
  getMeditations,
  getMeditationsById,
  getTotalMeditations,
  getWeekDays,
  getWeeks,
  getWeek,
  getMeditation,
  getNextMeditation,
  getPreviousMeditation
} from "../data";
import type {
  AppState,
  BadgeDefinition,
  CompletionRecord,
  DailyWord,
  JournalEntry,
  Meditation,
  Profile,
  Settings,
  Language
} from "../types";
import {
  addDays,
  daysBetween,
  localISODate,
  monthDay,
  parseLocalDate
} from "../utils/date";

const STORAGE_KEY = "cmv-meditacoes-v1";

let currentValidIds: Set<string> = new Set();

function updateValidIds(): void {
  const meditations = getMeditations();
  currentValidIds = new Set(meditations.map((m: Meditation) => m.id));
}

function defaultState(): AppState {
  return {
    version: 1,
    profile: { name: "", onboarded: false },
    settings: {
      theme: "system",
      fontScale: 1,
      speechRate: 1,
      voiceURI: "",
      autoCompleteListen: true,
      freeMode: false,
      language: "pt"
    },
    progress: {},
    bookmarks: [],
    journal: {},
    dailyWord: null
  };
}

function loadState(): AppState {
  const base = defaultState();
  if (typeof window === "undefined") return base;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const settings = { ...base.settings, ...(parsed.settings ?? {}) };
    // Ensure language is set
    if (!settings.language) settings.language = "pt";
    return {
      ...base,
      ...parsed,
      profile: { ...base.profile, ...(parsed.profile ?? {}) },
      settings,
      progress: parsed.progress ?? {},
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      journal:
        parsed.journal && typeof parsed.journal === "object"
          ? parsed.journal
          : {},
      dailyWord:
        parsed.dailyWord && typeof parsed.dailyWord === "object"
          ? parsed.dailyWord
          : null
    };
  } catch {
    return base;
  }
}

export const state = reactive<AppState>(loadState());
setUILanguage(state.settings.language);

// Initialize data on first load
if (typeof window !== "undefined") {
  initializeData(state.settings.language).then(() => {
    updateValidIds();
  });
}

if (typeof window !== "undefined") {
  watch(
    state,
    () => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // Storage can be unavailable in private mode. The app keeps working in memory.
      }
    },
    { deep: true }
  );

  // Watch for language changes
  watch(
    () => state.settings.language,
    async (newLang: Language) => {
      setUILanguage(newLang);
      await setDataLanguage(newLang);
      updateValidIds();
    }
  );
}

export const now = ref(new Date());
if (typeof window !== "undefined") {
  window.setInterval(() => {
    now.value = new Date();
  }, 60_000);
}

export const todayISO = computed(() => localISODate(now.value));
export const todayMonthDay = computed(() => monthDay(todayISO.value));

export const resolvedTheme = ref<"light" | "dark">("light");

function applyTheme(): void {
  if (typeof document === "undefined") return;
  const theme =
    state.settings.theme === "system"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : state.settings.theme;
  resolvedTheme.value = theme;
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  meta?.setAttribute("content", theme === "dark" ? "#071226" : "#f6f1e7");
}

function applyFontScale(): void {
  if (typeof document === "undefined") return;
  document.documentElement.style.setProperty(
    "--font-scale",
    String(state.settings.fontScale)
  );
}

if (typeof window !== "undefined") {
  applyTheme();
  applyFontScale();
  watch(
    () => [state.settings.theme, state.settings.fontScale],
    () => {
      applyTheme();
      applyFontScale();
    }
  );
  window
    .matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", () => {
      if (state.settings.theme === "system") applyTheme();
    });
}

export const displayName = computed(
  () => state.profile.name.trim() || "Peregrino"
);

export const completedIds = computed(() =>
  Object.keys(state.progress).filter((id) => currentValidIds.has(id))
);

export const completedEntries = computed(() =>
  getMeditations().filter((meditation) => Boolean(state.progress[meditation.id]))
);

export const completedCount = computed(() => completedEntries.value.length);
export const completionPercent = computed(() =>
  Math.round((completedCount.value / getTotalMeditations()) * 100)
);

export const readCount = computed(
  () =>
    completedEntries.value.filter(
      (meditation) => state.progress[meditation.id]?.readAt
    ).length
);

export const listenedCount = computed(
  () =>
    completedEntries.value.filter(
      (meditation) => state.progress[meditation.id]?.listenedAt
    ).length
);

export const totalMinutes = computed(() =>
  completedEntries.value.reduce(
    (total, meditation) => total + meditation.minutes,
    0
  )
);

function uniqueCompletionDates(): string[] {
  const dates = new Set<string>();
  for (const record of Object.values(state.progress)) {
    if (!record?.completedAt) continue;
    dates.add(localISODate(new Date(record.completedAt)));
  }
  return [...dates].sort();
}

export const streak = computed(() => {
  const dates = new Set(uniqueCompletionDates());
  let cursor = todayISO.value;
  if (!dates.has(cursor)) cursor = addDays(cursor, -1);
  let count = 0;
  while (dates.has(cursor)) {
    count += 1;
    cursor = addDays(cursor, -1);
  }
  return count;
});

export const longestStreak = computed(() => {
  const dates = uniqueCompletionDates();
  if (!dates.length) return 0;
  let best = 1;
  let current = 1;
  for (let index = 1; index < dates.length; index += 1) {
    if (daysBetween(dates[index - 1], dates[index]) === 1) {
      current += 1;
      best = Math.max(best, current);
    } else {
      current = 1;
    }
  }
  return best;
});

export const todayEntries = computed(() =>
  getMeditations().filter(
    (meditation) => monthDay(meditation.date) === todayMonthDay.value
  )
);

export const isToday = (meditation: Meditation): boolean =>
  monthDay(meditation.date) === todayMonthDay.value;

export const isUnlocked = (meditation: Meditation): boolean =>
  state.settings.freeMode || todayISO.value >= meditation.date;

export const daysUntil = (meditation: Meditation): number =>
  Math.max(0, daysBetween(todayISO.value, meditation.date));

export const featuredEntry = computed<Meditation>(() => {
  const today = todayEntries.value[0];
  if (today) return today;
  const unlocked = getMeditations().filter(
    (meditation) => todayISO.value >= meditation.date
  );
  if (unlocked.length) return unlocked[unlocked.length - 1];
  return getMeditations()[0];
});

export const todayCompleted = computed(() => {
  if (!todayEntries.value.length) return false;
  return todayEntries.value.every((meditation) =>
    Boolean(state.progress[meditation.id])
  );
});

export const nextMeditationToDo = computed<Meditation | null>(() => {
  const unlockedPending = getMeditations().find(
    (meditation) => isUnlocked(meditation) && !state.progress[meditation.id]
  );
  if (unlockedPending) return unlockedPending;
  return getMeditations().find((meditation) => !state.progress[meditation.id]) ?? null;
});

export const nextMeditation = computed<Meditation | null>(() => {
  const current = featuredEntry.value;
  const index = getMeditations().findIndex(
    (meditation) => meditation.id === current.id
  );
  return getMeditations()[index + 1] ?? null;
});

export const lastCompletedEntry = computed<Meditation | null>(() => {
  const records = Object.entries(state.progress)
    .filter(([id]) => currentValidIds.has(id))
    .sort(
      (a, b) =>
        new Date(b[1].completedAt).getTime() -
        new Date(a[1].completedAt).getTime()
    );
  return records.length ? getMeditation(records[0][0]) ?? null : null;
});

export const bookmarkedEntries = computed(() =>
  state.bookmarks
    .map((id) => getMeditation(id))
    .filter((meditation): meditation is Meditation => Boolean(meditation))
);

export function isBookmarked(id: string): boolean {
  return state.bookmarks.includes(id);
}

export function toggleBookmark(id: string): boolean {
  const index = state.bookmarks.indexOf(id);
  if (index >= 0) {
    state.bookmarks.splice(index, 1);
    return false;
  }
  state.bookmarks.push(id);
  return true;
}

/* ------------------------------------------------------------------ */
/* Spiritual journal and "word to live today"                          */
/* ------------------------------------------------------------------ */

export interface JournalItem {
  entry: JournalEntry;
  meditation: Meditation;
}

export const journalEntries = computed<JournalItem[]>(() =>
  Object.values(state.journal)
    .map((entry) => ({
      entry,
      meditation: getMeditation(entry.meditationId)
    }))
    .filter((item): item is JournalItem => Boolean(item.meditation))
    .sort(
      (a, b) =>
        b.meditation.date.localeCompare(a.meditation.date) ||
        b.entry.updatedAt.localeCompare(a.entry.updatedAt)
    )
);

export const journalCount = computed(() => journalEntries.value.length);

export const todayWord = computed<DailyWord | null>(() =>
  state.dailyWord?.date === todayISO.value ? state.dailyWord : null
);

export const lastWord = computed<DailyWord | null>(() => state.dailyWord);

export function getJournalEntry(id: string): JournalEntry | null {
  return state.journal[id] ?? null;
}

export function saveJournalEntry(
  id: string,
  text: string,
  word: string
): boolean {
  const cleanText = text.trim();
  const cleanWord = word.trim().slice(0, 180);
  if (!cleanText && !cleanWord) {
    delete state.journal[id];
    return false;
  }
  state.journal[id] = {
    meditationId: id,
    text: cleanText,
    word: cleanWord,
    updatedAt: new Date().toISOString()
  };
  const meditation = getMeditation(id);
  if (meditation?.date === todayISO.value) {
    if (cleanWord) saveDailyWord(cleanWord, id);
    else if (!state.dailyWord || state.dailyWord.meditationId === id) {
      clearDailyWord();
    }
  }
  return true;
}

export function deleteJournalEntry(id: string): void {
  delete state.journal[id];
  const meditation = getMeditation(id);
  if (
    meditation?.date === todayISO.value &&
    (!state.dailyWord || state.dailyWord.meditationId === id)
  ) {
    clearDailyWord();
  }
}

export function saveDailyWord(text: string, meditationId?: string): void {
  const clean = text.trim().slice(0, 180);
  if (!clean) {
    state.dailyWord = null;
    return;
  }
  state.dailyWord = {
    date: todayISO.value,
    text: clean,
    meditationId,
    updatedAt: new Date().toISOString()
  };
}

export function clearDailyWord(): void {
  state.dailyWord = null;
}


export interface WeekProgress {
  week: number;
  total: number;
  completed: number;
  percent: number;
  complete: boolean;
}

export function getWeekProgress(week: number): WeekProgress {
  const days = getWeekDays(week);
  const completed = days.filter((meditation) =>
    Boolean(state.progress[meditation.id])
  ).length;
  return {
    week,
    total: days.length,
    completed,
    percent: days.length ? Math.round((completed / days.length) * 100) : 0,
    complete: days.length > 0 && completed === days.length
  };
}

export const weekProgress = computed(() =>
  getWeeks().map((week) => getWeekProgress(week.number))
);

export const currentWeek = computed(() => {
  const today = todayISO.value;
  if (today >= "2026-12-25") return 5;
  if (today >= "2026-12-20") return 4;
  if (today >= "2026-12-13") return 3;
  if (today >= "2026-12-06") return 2;
  if (today >= "2026-11-29") return 1;
  return 1;
});

export const seasonHasStarted = computed(
  () => todayISO.value >= "2026-11-29"
);

export const seasonIsOver = computed(() => todayISO.value > "2026-12-27");

export const daysToSeasonStart = computed(() =>
  Math.max(0, daysBetween(todayISO.value, "2026-11-29"))
);

export function completionMode(
  id: string
): "read" | "listen" | "both" | null {
  const record = state.progress[id];
  if (!record) return null;
  if (record.readAt && record.listenedAt) return "both";
  if (record.listenedAt) return "listen";
  return "read";
}

export function hasRead(id: string): boolean {
  return Boolean(state.progress[id]?.readAt);
}

export function hasListened(id: string): boolean {
  return Boolean(state.progress[id]?.listenedAt);
}

function hasLateCompletion(): boolean {
  return Object.values(state.progress).some((record) => {
    const hour = new Date(record.completedAt).getHours();
    return hour >= 21 || hour < 5;
  });
}

function hasEarlyCompletion(): boolean {
  return Object.values(state.progress).some((record) => {
    const hour = new Date(record.completedAt).getHours();
    return hour >= 5 && hour < 7;
  });
}

export const badgeDefinitions = computed<BadgeDefinition[]>(() => [
  {
    id: "first",
    title: translate("badge.first.title"),
    description: translate("badge.first.desc"),
    icon: "Sparkles",
    tone: "gold",
    unlocked: () => completedCount.value >= 1
  },
  {
    id: "week1",
    title: translate("badge.week1.title"),
    description: translate("badge.week1.desc"),
    icon: "Flame",
    tone: "rose",
    progress: () => `${getWeekProgress(1).completed}/${getWeekProgress(1).total}`,
    unlocked: () => getWeekProgress(1).complete
  },
  {
    id: "week2",
    title: translate("badge.week2.title"),
    description: translate("badge.week2.desc"),
    icon: "Footprints",
    tone: "blue",
    progress: () => `${getWeekProgress(2).completed}/${getWeekProgress(2).total}`,
    unlocked: () => getWeekProgress(2).complete
  },
  {
    id: "week3",
    title: translate("badge.week3.title"),
    description: translate("badge.week3.desc"),
    icon: "Sun",
    tone: "gold",
    progress: () => `${getWeekProgress(3).completed}/${getWeekProgress(3).total}`,
    unlocked: () => getWeekProgress(3).complete
  },
  {
    id: "week4",
    title: translate("badge.week4.title"),
    description: translate("badge.week4.desc"),
    icon: "Heart",
    tone: "rose",
    progress: () => `${getWeekProgress(4).completed}/${getWeekProgress(4).total}`,
    unlocked: () => getWeekProgress(4).complete
  },
  {
    id: "streak7",
    title: translate("badge.streak7.title"),
    description: translate("badge.streak7.desc"),
    icon: "CalendarCheck",
    tone: "sage",
    progress: () => `${Math.min(streak.value, 7)}/7`,
    unlocked: () => streak.value >= 7
  },
  {
    id: "listen5",
    title: translate("badge.listen5.title"),
    description: translate("badge.listen5.desc"),
    icon: "Headphones",
    tone: "blue",
    progress: () => `${Math.min(listenedCount.value, 5)}/5`,
    unlocked: () => listenedCount.value >= 5
  },
  {
    id: "half",
    title: translate("badge.half.title"),
    description: translate("badge.half.desc"),
    icon: "Milestone",
    tone: "gold",
    progress: () => `${Math.min(completedCount.value, 15)}/15`,
    unlocked: () => completedCount.value >= 15
  },
  {
    id: "christmas",
    title: translate("badge.christmas.title"),
    description: translate("badge.christmas.desc"),
    icon: "Star",
    tone: "gold",
    progress: () => {
      const week = getWeekProgress(5);
      return `${week.completed}/${week.total}`;
    },
    unlocked: () => getWeekProgress(5).complete
  },
  {
    id: "night",
    title: translate("badge.night.title"),
    description: translate("badge.night.desc"),
    icon: "Moon",
    tone: "blue",
    unlocked: () => hasLateCompletion()
  },
  {
    id: "dawn",
    title: translate("badge.dawn.title"),
    description: translate("badge.dawn.desc"),
    icon: "Sunrise",
    tone: "sage",
    unlocked: () => hasEarlyCompletion()
  },
  {
    id: "complete",
    title: translate("badge.complete.title"),
    description: translate("badge.complete.desc"),
    icon: "Crown",
    tone: "gold",
    progress: () => `${completedCount.value}/${getTotalMeditations()}`,
    unlocked: () => completedCount.value >= getTotalMeditations()
  }
]);

export const unlockedBadges = computed(() =>
  badgeDefinitions.value.filter((badge) => badge.unlocked())
);

export const lockedBadges = computed(() =>
  badgeDefinitions.value.filter((badge) => !badge.unlocked())
);

export interface CompleteResult {
  isNew: boolean;
  entry: Meditation;
  newBadges: BadgeDefinition[];
  streak: number;
  completedCount: number;
}

export function markComplete(
  id: string,
  mode: "read" | "listen"
): CompleteResult | null {
  const entry = getMeditation(id);
  if (!entry) return null;
  const before = new Set(unlockedBadges.value.map((badge) => badge.id));
  const existing = state.progress[id];
  const timestamp = new Date().toISOString();
  const record: CompletionRecord = existing
    ? { ...existing }
    : { completedAt: timestamp, lastMode: mode };

  if (mode === "read") record.readAt = timestamp;
  else record.listenedAt = timestamp;
  record.lastMode = mode;
  state.progress[id] = record;

  const newBadges = unlockedBadges.value.filter(
    (badge) => !before.has(badge.id)
  );

  return {
    isNew: !existing,
    entry,
    newBadges,
    streak: streak.value,
    completedCount: completedCount.value
  };
}

export function unmarkComplete(id: string): void {
  delete state.progress[id];
}

export function setProfile(patch: Partial<Profile>): void {
  Object.assign(state.profile, patch);
}

export function updateSettings(patch: Partial<Settings>): void {
  Object.assign(state.settings, patch);
}

export function resetProgress(): void {
  state.progress = {};
  state.bookmarks = [];
}

export function resetEverything(): void {
  const fresh = defaultState();
  state.profile = fresh.profile;
  state.settings = fresh.settings;
  state.progress = {};
  state.bookmarks = [];
  state.journal = {};
  state.dailyWord = null;
  applyTheme();
  applyFontScale();
}

export function daysInSeason(): number {
  return daysBetween("2026-11-29", "2026-12-27") + 1;
}

export function formatCompletionDate(record?: CompletionRecord): string {
  if (!record?.completedAt) return "";
  return parseLocalDate(
    localISODate(new Date(record.completedAt))
  ).toLocaleDateString("pt-BR");
}

export function getLanguage(): Language {
  return state.settings.language;
}

export async function setLanguage(lang: Language): Promise<void> {
  state.settings.language = lang;
  setUILanguage(lang);
  await setDataLanguage(lang);
  updateValidIds();
}