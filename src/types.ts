export type ParagraphKind = "text" | "quote" | "reflection";

export interface Paragraph {
  kind: ParagraphKind;
  text: string;
}

export interface MeditationSection {
  number: number;
  slug: string;
  title: string;
  label: string;
  paragraphs: Paragraph[];
  list?: string[];
  /** When set, recorded audio for this section lives under another day's folder. */
  audioDayId?: string;
}

export interface MeditationSource {
  id: "cmv" | "vaticannews";
  name: string;
  label: string;
  url: string;
}

export interface Meditation {
  id: string;
  date: string;
  weekday: string;
  day: number;
  month: number;
  dateLabel: string;
  title: string;
  week: number;
  season: "advento" | "natal" | "tempo-comum";
  gospelRef: string;
  excerpt: string;
  minutes: number;
  words: number;
  sections: MeditationSection[];
  source?: MeditationSource;
  /** Official audio URL (e.g., Vatican News podcast for the daily Word). */
  audioUrl?: string;
}

export interface WeekInfo {
  number: number;
  title: string;
  titlePt: string;
  artwork: string;
  artworkTitle: string;
  artist: string;
  description: string;
  kind?: "advent" | "daily";
}

export interface SourceInfo {
  title: string;
  subtitle: string;
  publisher: string;
  copyright: string;
  website: string;
  pdf: string;
}

export type Language = "pt" | "it";

export type ThemeMode = "system" | "light" | "dark";

export interface Settings {
  theme: ThemeMode;
  fontScale: number;
  speechRate: number;
  voiceURI: string;
  autoCompleteListen: boolean;
  freeMode: boolean;
  language: Language;
}

export interface CompletionRecord {
  readAt?: string;
  listenedAt?: string;
  completedAt: string;
  lastMode: "read" | "listen";
}

export interface Profile {
  name: string;
  onboarded: boolean;
}

export interface JournalEntry {
  meditationId: string;
  text: string;
  word: string;
  updatedAt: string;
}

export interface DailyWord {
  date: string;
  text: string;
  meditationId?: string;
  updatedAt: string;
}

export interface AppState {
  version: number;
  profile: Profile;
  settings: Settings;
  progress: Record<string, CompletionRecord>;
  bookmarks: string[];
  journal: Record<string, JournalEntry>;
  dailyWord: DailyWord | null;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  icon: string;
  tone: "gold" | "blue" | "rose" | "sage";
  progress?: () => string;
  unlocked: () => boolean;
}

export interface SpeechChunk {
  id: string;
  sectionSlug: string;
  sectionTitle: string;
  sectionLabel: string;
  text: string;
  kind: "heading" | "body" | "quote" | "list";
  /** False for external daily content that is read with the device voice. */
  hasRecording?: boolean;
  /** Recorded audio folder to use, when it differs from the active entry id. */
  audioDayId?: string;
  /** Direct remote audio URL, used by official daily audio (Vatican News). */
  audioUrl?: string;
  /** Text synthesized on demand (Edge TTS) when no recorded file exists. */
  ttsText?: string;
  /** Text shown in the player while a different text is spoken/served. */
  displayText?: string;
  /** True for the single official daily audio track (Vatican News). */
  official?: boolean;
  /** Section slugs covered by this official audio track. */
  covers?: string[];
  /** Chunks played in place of this one when its audio cannot be loaded. */
  fallback?: SpeechChunk[];
}
