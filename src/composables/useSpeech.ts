import { computed, ref, watch } from "vue";
import type { Language, Meditation, SpeechChunk } from "../types";
import { state, updateSettings } from "./useAppState";
import { translate } from "./useI18n";

const supported =
  typeof window !== "undefined" &&
  "speechSynthesis" in window &&
  "SpeechSynthesisUtterance" in window;

const voices = ref<SpeechSynthesisVoice[]>([]);
const active = ref(false);
const playing = ref(false);
const paused = ref(false);
const finished = ref(false);
const index = ref(0);
const chunks = ref<SpeechChunk[]>([]);
const error = ref("");

let generation = 0;
let finishCallback: (() => void) | null = null;
let voicesLoaded = false;

function loadVoices(): void {
  if (!supported) return;
  const available = window.speechSynthesis.getVoices();
  if (!available.length) return;
  voicesLoaded = true;
  voices.value = [...available].sort((a, b) => {
    const aLang = a.lang.toLowerCase();
    const bLang = b.lang.toLowerCase();
    const aItalian = aLang.startsWith("it") ? 0 : 1;
    const bItalian = bLang.startsWith("it") ? 0 : 1;
    if (aItalian !== bItalian) return aItalian - bItalian;
    const aPortuguese = aLang.startsWith("pt") ? 0 : 1;
    const bPortuguese = bLang.startsWith("pt") ? 0 : 1;
    if (aPortuguese !== bPortuguese) return aPortuguese - bPortuguese;
    return a.name.localeCompare(b.name);
  });
}

if (supported) {
  loadVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

export const italianVoices = computed(() =>
  voices.value.filter((voice) => voice.lang.toLowerCase().startsWith("it"))
);

export const portugueseVoices = computed(() =>
  voices.value.filter((voice) => voice.lang.toLowerCase().startsWith("pt"))
);

// Watch for language changes and reset voiceURI if the saved voice doesn't match new language
if (typeof window !== "undefined") {
  watch(
    () => state.settings.language,
    (newLang: Language) => {
      const currentVoiceURI = state.settings.voiceURI;
      if (currentVoiceURI) {
        const voice = voices.value.find((v) => v.voiceURI === currentVoiceURI);
        // If the selected voice doesn't match the new language, clear it
        if (voice) {
          const voiceLang = voice.lang.toLowerCase();
          if ((newLang === "pt" && !voiceLang.startsWith("pt")) ||
              (newLang === "it" && !voiceLang.startsWith("it"))) {
            updateSettings({ voiceURI: "" });
          }
        }
      }
      // Force voice reload
      loadVoices();
    }
  );
}

function preferredVoice(): SpeechSynthesisVoice | null {
  const chosen = state.settings.voiceURI;
  if (chosen) {
    const match = voices.value.find((voice) => voice.voiceURI === chosen);
    if (match) return match;
  }
  
  const lang = state.settings.language;
  if (lang === "pt") {
    return (
      portugueseVoices.value.find((voice) =>
        voice.lang.toLowerCase().startsWith("pt-br")
      ) ??
      portugueseVoices.value.find((voice) =>
        voice.lang.toLowerCase().startsWith("pt-pt")
      ) ??
      portugueseVoices.value[0] ??
      voices.value[0] ?? // Fallback to any voice
      null
    );
  }
  
  // Default to Italian
  return (
    italianVoices.value.find((voice) =>
      voice.lang.toLowerCase().startsWith("it-it")
    ) ??
    italianVoices.value.find((voice) =>
      voice.lang.toLowerCase().startsWith("it")
    ) ??
    italianVoices.value[0] ??
    voices.value[0] ?? // Fallback to any available voice
    null
  );
}

function splitText(text: string, maxLength = 230): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  if (clean.length <= maxLength) return [clean];

  const sentences =
    clean.match(/[^.!?…]+[.!?…]+[»”’]?|[^.!?…]+$/g)?.map((part) => part.trim()) ??
    [clean];
  const result: string[] = [];

  for (const sentence of sentences) {
    if (!sentence) continue;
    if (sentence.length <= maxLength) {
      result.push(sentence);
      continue;
    }
    const parts = sentence.split(/(?<=[,;:])\s+/);
    let buffer = "";
    for (const part of parts) {
      const candidate = buffer ? `${buffer} ${part}` : part;
      if (candidate.length > maxLength && buffer) {
        result.push(buffer.trim());
        buffer = part;
      } else {
        buffer = candidate;
      }
    }
    if (buffer.trim()) result.push(buffer.trim());
  }
  return result;
}

export function buildSpeechChunks(entry: Meditation): SpeechChunk[] {
  const result: SpeechChunk[] = [];
  result.push({
    id: "opening",
    sectionSlug: "abertura",
    sectionTitle: "Abertura",
    sectionLabel: "Abertura",
    text: `${entry.title}. ${entry.gospelRef}.`,
    kind: "heading"
  });

  for (const section of entry.sections) {
    result.push({
      id: `section-${section.slug}-heading`,
      sectionSlug: section.slug,
      sectionTitle: section.title,
      sectionLabel: section.label,
      text: section.title,
      kind: "heading"
    });

    section.paragraphs.forEach((paragraph, paragraphIndex) => {
      splitText(paragraph.text).forEach((piece, pieceIndex) => {
        result.push({
          id: `section-${section.slug}-p-${paragraphIndex}-${pieceIndex}`,
          sectionSlug: section.slug,
          sectionTitle: section.title,
          sectionLabel: section.label,
          text: piece,
          kind: paragraph.kind === "quote" ? "quote" : "body"
        });
      });
    });

    (section.list ?? []).forEach((item, itemIndex) => {
      splitText(item).forEach((piece, pieceIndex) => {
        result.push({
          id: `section-${section.slug}-list-${itemIndex}-${pieceIndex}`,
          sectionSlug: section.slug,
          sectionTitle: section.title,
          sectionLabel: section.label,
          text: piece,
          kind: "list"
        });
      });
    });
  }

  return result;
}

const currentChunk = computed<SpeechChunk | null>(
  () => chunks.value[index.value] ?? null
);

const voiceName = computed(() => preferredVoice()?.name ?? translate("profile.voice_default"));

const currentText = computed(() => currentChunk.value?.text ?? "");
const currentSectionLabel = computed(
  () => currentChunk.value?.sectionLabel ?? ""
);
const currentSectionTitle = computed(
  () => currentChunk.value?.sectionTitle ?? ""
);
const total = computed(() => chunks.value.length);
const progress = computed(() => {
  if (!total.value) return 0;
  if (finished.value) return 1;
  return Math.min(1, index.value / total.value);
});
const positionLabel = computed(() => {
  if (!total.value) return "";
  if (finished.value) return `${total.value} ${translate("common.out_of")} ${total.value}`;
  return `${Math.min(index.value + 1, total.value)} ${translate("common.out_of")} ${total.value}`;
});

function finish(): void {
  playing.value = false;
  paused.value = false;
  finished.value = true;
  index.value = Math.max(0, chunks.value.length - 1);
  const callback = finishCallback;
  finishCallback = null;
  callback?.();
}

function speakAt(position: number, sequence: number): void {
  if (!supported) return;
  if (position >= chunks.value.length) {
    finish();
    return;
  }
  const chunk = chunks.value[position];
  if (!chunk) {
    finish();
    return;
  }

  const utterance = new SpeechSynthesisUtterance(chunk.text);
  const voice = preferredVoice();
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  } else {
    // Fallback to language-appropriate default
    utterance.lang = state.settings.language === "pt" ? "pt-BR" : "it-IT";
  }
  utterance.rate = state.settings.speechRate;
  utterance.pitch = 1;
  utterance.volume = 1;

  utterance.onend = () => {
    if (sequence !== generation) return;
    const next = position + 1;
    index.value = next;
    if (next >= chunks.value.length) {
      finish();
    } else {
      speakAt(next, sequence);
    }
  };

  utterance.onerror = (event) => {
    if (sequence !== generation) return;
    if (event.error === "interrupted" || event.error === "canceled") return;
    error.value =
      event.error === "not-allowed"
        ? translate("audio.error_blocked")
        : translate("audio.error_playback");
    playing.value = false;
    paused.value = false;
  };

  window.speechSynthesis.speak(utterance);
}

function cancel(): void {
  if (!supported) return;
  generation += 1;
  window.speechSynthesis.cancel();
}

export interface StartOptions {
  onFinish?: () => void;
  startAt?: number;
}

export function startSpeech(
  newChunks: SpeechChunk[],
  options: StartOptions = {}
): void {
  if (!supported) {
    error.value =
      translate("audio.error_unsupported");
    return;
  }
  
  // Ensure voices are loaded
  if (voices.value.length === 0) {
    loadVoices();
    // If still no voices, wait a bit for voiceschanged event
    if (voices.value.length === 0) {
      // Small delay to allow voices to load
      setTimeout(() => {
        if (voices.value.length > 0) {
          startSpeechInternal(newChunks, options);
        } else {
          error.value = translate("audio.error_no_voice");
        }
      }, 300);
      return;
    }
  }
  
  startSpeechInternal(newChunks, options);
}

function startSpeechInternal(
  newChunks: SpeechChunk[],
  options: StartOptions = {}
): void {
  cancel();
  chunks.value = newChunks;
  index.value = Math.max(0, Math.min(options.startAt ?? 0, newChunks.length - 1));
  active.value = true;
  finished.value = false;
  paused.value = false;
  playing.value = true;
  error.value = "";
  finishCallback = options.onFinish ?? null;
  const sequence = generation;
  speakAt(index.value, sequence);
}

export function pauseSpeech(): void {
  if (!supported || !active.value || !playing.value) return;
  window.speechSynthesis.pause();
  playing.value = false;
  paused.value = true;
}

export function resumeSpeech(): void {
  if (!supported || !active.value || !paused.value) return;
  window.speechSynthesis.resume();
  playing.value = true;
  paused.value = false;
}

export function stopSpeech(): void {
  if (!supported) return;
  cancel();
  active.value = false;
  playing.value = false;
  paused.value = false;
  finished.value = false;
  index.value = 0;
  chunks.value = [];
  error.value = "";
  finishCallback = null;
}

export function nextSpeech(): void {
  if (!active.value) return;
  const target = Math.min(index.value + 1, chunks.value.length - 1);
  cancel();
  index.value = target;
  finished.value = false;
  playing.value = true;
  paused.value = false;
  speakAt(target, generation);
}

export function previousSpeech(): void {
  if (!active.value) return;
  const target = Math.max(0, index.value - 1);
  cancel();
  index.value = target;
  finished.value = false;
  playing.value = true;
  paused.value = false;
  speakAt(target, generation);
}

export function jumpToSection(slug: string): void {
  if (!active.value) return;
  const target = chunks.value.findIndex((chunk) => chunk.sectionSlug === slug);
  if (target === -1) return;
  cancel();
  index.value = target;
  finished.value = false;
  playing.value = true;
  paused.value = false;
  speakAt(target, generation);
}

export function restartCurrent(): void {
  if (!active.value) return;
  cancel();
  finished.value = false;
  playing.value = true;
  paused.value = false;
  speakAt(index.value, generation);
}

export function restartSpeech(): void {
  if (!active.value || !chunks.value.length) return;
  cancel();
  index.value = 0;
  finished.value = false;
  playing.value = true;
  paused.value = false;
  speakAt(0, generation);
}

export function useSpeech() {
  return {
    supported,
    voices,
    italianVoices,
    portugueseVoices,
    active,
    playing,
    paused,
    finished,
    error,
    currentText,
    currentChunk,
    currentSectionLabel,
    currentSectionTitle,
    voiceName,
    progress,
    positionLabel,
    total,
    startSpeech,
    pauseSpeech,
    resumeSpeech,
    stopSpeech,
    nextSpeech,
    previousSpeech,
    jumpToSection,
    restartCurrent,
    restartSpeech,
    buildSpeechChunks,
    loadVoices
  };
}
