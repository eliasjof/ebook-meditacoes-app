import { computed, reactive, ref, watch } from "vue";
import {
  getMeditation,
  meditations,
  TOTAL_MEDITATIONS,
  weekDays,
  weeks
} from "../data";
import type {
  AppState,
  BadgeDefinition,
  CompletionRecord,
  Meditation,
  Profile,
  Settings
} from "../types";
import {
  addDays,
  daysBetween,
  localISODate,
  monthDay,
  parseLocalDate
} from "../utils/date";

const STORAGE_KEY = "cmv-meditacoes-v1";
const VALID_IDS = new Set(meditations.map((meditation) => meditation.id));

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
      freeMode: false
    },
    progress: {},
    bookmarks: []
  };
}

function loadState(): AppState {
  const base = defaultState();
  if (typeof window === "undefined") return base;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...base,
      ...parsed,
      profile: { ...base.profile, ...(parsed.profile ?? {}) },
      settings: { ...base.settings, ...(parsed.settings ?? {}) },
      progress: parsed.progress ?? {},
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : []
    };
  } catch {
    return base;
  }
}

export const state = reactive<AppState>(loadState());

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
  Object.keys(state.progress).filter((id) => VALID_IDS.has(id))
);

export const completedEntries = computed(() =>
  meditations.filter((meditation) => Boolean(state.progress[meditation.id]))
);

export const completedCount = computed(() => completedEntries.value.length);
export const completionPercent = computed(() =>
  Math.round((completedCount.value / TOTAL_MEDITATIONS) * 100)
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
  meditations.filter(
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
  const unlocked = meditations.filter(
    (meditation) => todayISO.value >= meditation.date
  );
  if (unlocked.length) return unlocked[unlocked.length - 1];
  return meditations[0];
});

export const todayCompleted = computed(() => {
  if (!todayEntries.value.length) return false;
  return todayEntries.value.every((meditation) =>
    Boolean(state.progress[meditation.id])
  );
});

export const nextMeditationToDo = computed<Meditation | null>(() => {
  const unlockedPending = meditations.find(
    (meditation) => isUnlocked(meditation) && !state.progress[meditation.id]
  );
  if (unlockedPending) return unlockedPending;
  return meditations.find((meditation) => !state.progress[meditation.id]) ?? null;
});

export const nextMeditation = computed<Meditation | null>(() => {
  const current = featuredEntry.value;
  const index = meditations.findIndex(
    (meditation) => meditation.id === current.id
  );
  return meditations[index + 1] ?? null;
});

export const lastCompletedEntry = computed<Meditation | null>(() => {
  const records = Object.entries(state.progress)
    .filter(([id]) => VALID_IDS.has(id))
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

export interface WeekProgress {
  week: number;
  total: number;
  completed: number;
  percent: number;
  complete: boolean;
}

export function getWeekProgress(week: number): WeekProgress {
  const days = weekDays(week);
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
  weeks.map((week) => getWeekProgress(week.number))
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

export const badgeDefinitions: BadgeDefinition[] = [
  {
    id: "first",
    title: "Primeiro passo",
    description: "Conclua sua primeira meditação.",
    icon: "Sparkles",
    tone: "gold",
    unlocked: () => completedCount.value >= 1
  },
  {
    id: "week1",
    title: "Coração vigilante",
    description: "Conclua a primeira semana do Advento.",
    icon: "Flame",
    tone: "rose",
    progress: () => `${getWeekProgress(1).completed}/${getWeekProgress(1).total}`,
    unlocked: () => getWeekProgress(1).complete
  },
  {
    id: "week2",
    title: "Preparai o caminho",
    description: "Conclua a segunda semana do Advento.",
    icon: "Footprints",
    tone: "blue",
    progress: () => `${getWeekProgress(2).completed}/${getWeekProgress(2).total}`,
    unlocked: () => getWeekProgress(2).complete
  },
  {
    id: "week3",
    title: "Alegra-te",
    description: "Conclua a terceira semana do Advento.",
    icon: "Sun",
    tone: "gold",
    progress: () => `${getWeekProgress(3).completed}/${getWeekProgress(3).total}`,
    unlocked: () => getWeekProgress(3).complete
  },
  {
    id: "week4",
    title: "Eis-me",
    description: "Conclua a quarta semana do Advento.",
    icon: "Heart",
    tone: "rose",
    progress: () => `${getWeekProgress(4).completed}/${getWeekProgress(4).total}`,
    unlocked: () => getWeekProgress(4).complete
  },
  {
    id: "streak7",
    title: "Sete dias de vigília",
    description: "Mantenha uma sequência de sete dias.",
    icon: "CalendarCheck",
    tone: "sage",
    progress: () => `${Math.min(longestStreak.value, 7)}/7`,
    unlocked: () => longestStreak.value >= 7
  },
  {
    id: "listen5",
    title: "Ouvinte atento",
    description: "Escute cinco meditações.",
    icon: "Headphones",
    tone: "blue",
    progress: () => `${Math.min(listenedCount.value, 5)}/5`,
    unlocked: () => listenedCount.value >= 5
  },
  {
    id: "half",
    title: "Meio caminho",
    description: "Conclua quinze meditações.",
    icon: "Milestone",
    tone: "gold",
    progress: () => `${Math.min(completedCount.value, 15)}/15`,
    unlocked: () => completedCount.value >= 15
  },
  {
    id: "christmas",
    title: "Noite de luz",
    description: "Conclua as meditações do Natal.",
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
    title: "Vigília noturna",
    description: "Conclua uma meditação depois das 21h.",
    icon: "Moon",
    tone: "blue",
    unlocked: () => hasLateCompletion()
  },
  {
    id: "dawn",
    title: "Ao amanhecer",
    description: "Conclua uma meditação entre 5h e 7h.",
    icon: "Sunrise",
    tone: "sage",
    unlocked: () => hasEarlyCompletion()
  },
  {
    id: "complete",
    title: "Caminho completo",
    description: "Conclua todas as 30 meditações.",
    icon: "Crown",
    tone: "gold",
    progress: () => `${completedCount.value}/${TOTAL_MEDITATIONS}`,
    unlocked: () => completedCount.value >= TOTAL_MEDITATIONS
  }
];

export const unlockedBadges = computed(() =>
  badgeDefinitions.filter((badge) => badge.unlocked())
);

export const lockedBadges = computed(() =>
  badgeDefinitions.filter((badge) => !badge.unlocked())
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
