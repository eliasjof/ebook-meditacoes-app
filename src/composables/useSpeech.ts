import { computed, ref, watch } from "vue";
import type { Language, Meditation, SpeechChunk } from "../types";
import { state, updateSettings } from "./useAppState";
import { translate } from "./useI18n";

const synthSupported =
  typeof window !== "undefined" &&
  "speechSynthesis" in window &&
  "SpeechSynthesisUtterance" in window;
const canPlayAudio = typeof Audio !== "undefined";
// Playback is possible either through the pre-recorded .mp3 files or, as a
// fallback, through the device speech synthesis.
const supported = canPlayAudio || synthSupported;

const voices = ref<SpeechSynthesisVoice[]>([]);
const active = ref(false);
const playing = ref(false);
const paused = ref(false);
const finished = ref(false);
const index = ref(0);
const chunks = ref<SpeechChunk[]>([]);
const error = ref("");
const activeDayId = ref("");
const usingAudio = ref(false);
const currentTime = ref(0);
const duration = ref(0);

// Single reusable <audio> element for the pre-recorded meditations.
// Speech synthesis stays as a per-chunk fallback when a file is missing.
const audioEl: HTMLAudioElement | null =
  typeof Audio !== "undefined" ? new Audio() : null;
if (audioEl) {
  audioEl.preload = "auto";
  audioEl.setAttribute("playsinline", "");
}

// Separate audio element for the pause music
const pauseAudioEl: HTMLAudioElement | null =
  typeof Audio !== "undefined" ? new Audio() : null;
if (pauseAudioEl) {
  pauseAudioEl.preload = "auto";
  pauseAudioEl.setAttribute("playsinline", "");
  pauseAudioEl.loop = false;
  // Preload the pause audio
  const base = (import.meta.env.BASE_URL || "/").replace(/\/?$/, "/");
  pauseAudioEl.src = `${base}audio/audio_pause.mp3`;
  pauseAudioEl.load();
}

let pauseResolve: (() => void) | null = null;

function resolvePauseAudio(): void {
  const resolve = pauseResolve;
  pauseResolve = null;
  resolve?.();
}

function playPauseAudio(): Promise<void> {
  return new Promise((resolve) => {
    if (!pauseAudioEl) {
      resolve();
      return;
    }
    resolvePauseAudio();
    pauseResolve = resolve;
    pauseAudioEl.volume = 0.6;
    pauseAudioEl.currentTime = 0;
    const promise = pauseAudioEl.play();
    if (promise) {
      promise.catch(() => {
        // Ignore play errors (e.g., user interaction required)
        if (pauseResolve === resolve) {
          pauseAudioEl.onended = null;
          resolvePauseAudio();
        }
      });
    }
    pauseAudioEl.onended = () => {
      pauseAudioEl.onended = null;
      if (pauseResolve === resolve) resolvePauseAudio();
    };
    // Safety timeout in case onended doesn't fire
    setTimeout(() => {
      if (pauseResolve === resolve) {
        pauseAudioEl.onended = null;
        resolvePauseAudio();
      }
    }, 10000);
  });
}

let generation = 0;
let pendingResumeChunk: number | null = null;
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

if (synthSupported) {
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
      // The narration language changed: stop the current recording so the
      // next playback starts from the newly selected language.
      if (active.value) stopSpeech();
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

const SPEAKABLE_TEXT = /[\p{L}\p{N}]/u;

export function buildSpeechChunks(entry: Meditation): SpeechChunk[] {
  const result: SpeechChunk[] = [];
  const isExternal = Boolean(entry.source && entry.source.id !== "cmv");
  result.push({
    id: "opening",
    sectionSlug: "abertura",
    sectionTitle: translate("audio.opening"),
    sectionLabel: translate("audio.opening"),
    text: `${entry.title}. ${entry.gospelRef}.`,
    kind: "heading",
    hasRecording: !isExternal
  });

  for (const section of entry.sections) {
    // External daily meditations have no recorded narration for their own
    // sections (the device voice reads them), but the preparation and closing
    // prayers reuse the recordings of the donor day.
    const sectionHasRecording = !isExternal || Boolean(section.audioDayId);
    const audioDayId = section.audioDayId;

    result.push({
      id: `section-${section.slug}-heading`,
      sectionSlug: section.slug,
      sectionTitle: section.title,
      sectionLabel: section.label,
      text: section.title,
      kind: "heading",
      hasRecording: sectionHasRecording,
      audioDayId
    });

    section.paragraphs.forEach((paragraph, paragraphIndex) => {
      splitText(paragraph.text).forEach((piece, pieceIndex) => {
        // Pieces made only of punctuation/quotes have no recorded audio and
        // nothing to speak; keep their index so the remaining ids stay stable.
        if (!SPEAKABLE_TEXT.test(piece)) return;
        result.push({
          id: `section-${section.slug}-p-${paragraphIndex}-${pieceIndex}`,
          sectionSlug: section.slug,
          sectionTitle: section.title,
          sectionLabel: section.label,
          text: piece,
          kind: paragraph.kind === "quote" ? "quote" : "body",
          hasRecording: sectionHasRecording,
          audioDayId
        });
      });
    });

    (section.list ?? []).forEach((item, itemIndex) => {
      splitText(item).forEach((piece, pieceIndex) => {
        if (!SPEAKABLE_TEXT.test(piece)) return;
        result.push({
          id: `section-${section.slug}-list-${itemIndex}-${pieceIndex}`,
          sectionSlug: section.slug,
          sectionTitle: section.title,
          sectionLabel: section.label,
          text: piece,
          kind: "list",
          hasRecording: sectionHasRecording,
          audioDayId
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

function resolveAudioUrl(chunk: SpeechChunk): string {
  const lang = state.settings.language;
  const base = (import.meta.env.BASE_URL || "/").replace(/\/?$/, "/");
  const dayId = chunk.audioDayId || activeDayId.value;
  if (dayId) {
    return `${base}audio/${lang}/${dayId}/${chunk.id}.mp3`;
  }
  return `${base}audio/${lang}/${chunk.id}.mp3`;
}

function detachAudio(): void {
  if (!audioEl) return;
  audioEl.onended = null;
  audioEl.onerror = null;
  audioEl.ontimeupdate = null;
  audioEl.onloadedmetadata = null;
  audioEl.pause();
  usingAudio.value = false;
  currentTime.value = 0;
  duration.value = 0;
}

function cancel(): void {
  generation += 1;
  pendingResumeChunk = null;
  detachAudio();
  stopPauseAudio();
  if (synthSupported) window.speechSynthesis.cancel();
}

function stopPauseAudio(): void {
  if (pauseAudioEl) {
    pauseAudioEl.onended = null;
    pauseAudioEl.pause();
    pauseAudioEl.currentTime = 0;
  }
  resolvePauseAudio();
}

function speakChunk(chunk: SpeechChunk, position: number, sequence: number): void {
  if (!synthSupported) {
    usingAudio.value = false;
    error.value = translate("audio.error_unsupported");
    playing.value = false;
    paused.value = false;
    return;
  }

  usingAudio.value = false;
  if (voices.value.length === 0) loadVoices();

  const utterance = new SpeechSynthesisUtterance(chunk.text);
  const voice = preferredVoice();
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  } else {
    utterance.lang = state.settings.language === "pt" ? "pt-BR" : "it-IT";
  }
  utterance.rate = state.settings.speechRate;
  utterance.pitch = 1;
  utterance.volume = 1;

  utterance.onend = async () => {
    if (sequence !== generation) return;
    const next = position + 1;
    if (next >= chunks.value.length) {
      finish();
    } else {
      const nextChunk = chunks.value[next];
      // Add pause audio between sections when playing all
      if (nextChunk.sectionSlug !== chunk.sectionSlug) {
        await playPauseAudio();
        if (sequence !== generation) return;
        if (paused.value) {
          pendingResumeChunk = next;
          return;
        }
        playChunk(next, sequence);
      } else {
        playChunk(next, sequence);
      }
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

function playAudioChunk(
  chunk: SpeechChunk,
  position: number,
  sequence: number
): void {
  if (!audioEl) {
    speakChunk(chunk, position, sequence);
    return;
  }

  let fellBack = false;
  const fallback = () => {
    if (fellBack || sequence !== generation) return;
    fellBack = true;
    detachAudio();
    speakChunk(chunk, position, sequence);
  };

  usingAudio.value = true;

  // Track current time and duration for seeking
  audioEl.ontimeupdate = () => {
    if (sequence === generation) {
      currentTime.value = audioEl.currentTime;
    }
  };
  audioEl.onloadedmetadata = () => {
    if (sequence === generation) {
      duration.value = audioEl.duration;
    }
  };

  audioEl.onended = async () => {
    if (sequence !== generation) return;
    const next = position + 1;
    if (next >= chunks.value.length) {
      finish();
    } else {
      const nextChunk = chunks.value[next];
      // Add pause audio between sections when playing all
      if (nextChunk.sectionSlug !== chunk.sectionSlug) {
        await playPauseAudio();
        if (sequence !== generation) return;
        if (paused.value) {
          pendingResumeChunk = next;
          return;
        }
        playChunk(next, sequence);
      } else {
        playChunk(next, sequence);
      }
    }
  };
  audioEl.onerror = fallback;
  audioEl.src = resolveAudioUrl(chunk);
  audioEl.playbackRate = state.settings.speechRate;
  const promise = audioEl.play();
  if (promise) {
    promise.catch((reason: unknown) => {
      // Pausing aborts a pending play() call: that is not an audio failure.
      if ((reason as DOMException | undefined)?.name === "AbortError") return;
      fallback();
    });
  }
}

function playChunk(position: number, sequence: number): void {
  if (position >= chunks.value.length) {
    finish();
    return;
  }
  const chunk = chunks.value[position];
  if (!chunk) {
    finish();
    return;
  }

  index.value = position;
  if (audioEl && chunk.hasRecording !== false) {
    playAudioChunk(chunk, position, sequence);
  } else {
    speakChunk(chunk, position, sequence);
  }
}

export function seekAudio(time: number): void {
  if (!audioEl || !usingAudio.value) return;
  const clamped = Math.max(0, Math.min(time, audioEl.duration || time));
  audioEl.currentTime = clamped;
  currentTime.value = clamped;
}

export interface StartOptions {
  onFinish?: () => void;
  startAt?: number;
  dayId?: string;
}

export function startSpeech(
  newChunks: SpeechChunk[],
  options: StartOptions = {}
): void {
  if (!newChunks.length) return;

  cancel();
  activeDayId.value = options.dayId ?? "";
  chunks.value = newChunks;
  index.value = Math.max(0, Math.min(options.startAt ?? 0, newChunks.length - 1));
  active.value = true;
  finished.value = false;
  paused.value = false;
  playing.value = true;
  error.value = "";
  finishCallback = options.onFinish ?? null;
  playChunk(index.value, generation);
}

export function pauseSpeech(): void {
  if (!active.value || !playing.value) return;
  if (usingAudio.value && audioEl) {
    audioEl.pause();
  } else if (synthSupported) {
    window.speechSynthesis.pause();
  }
  stopPauseAudio();
  playing.value = false;
  paused.value = true;
}

export function resumeSpeech(): void {
  if (!active.value || !paused.value) return;
  if (pendingResumeChunk !== null) {
    const target = pendingResumeChunk;
    pendingResumeChunk = null;
    playing.value = true;
    paused.value = false;
    playChunk(target, generation);
    return;
  }
  if (usingAudio.value && audioEl) {
    const promise = audioEl.play();
    if (promise) promise.catch(() => undefined);
  } else if (synthSupported) {
    window.speechSynthesis.resume();
  }
  playing.value = true;
  paused.value = false;
}

export function stopSpeech(): void {
  cancel();
  active.value = false;
  playing.value = false;
  paused.value = false;
  finished.value = false;
  index.value = 0;
  chunks.value = [];
  error.value = "";
  activeDayId.value = "";
  usingAudio.value = false;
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
  playChunk(target, generation);
}

export function previousSpeech(): void {
  if (!active.value) return;
  const target = Math.max(0, index.value - 1);
  cancel();
  index.value = target;
  finished.value = false;
  playing.value = true;
  paused.value = false;
  playChunk(target, generation);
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
  playChunk(target, generation);
}

export function restartCurrent(): void {
  if (!active.value) return;
  cancel();
  finished.value = false;
  playing.value = true;
  paused.value = false;
  playChunk(index.value, generation);
}

export function restartSpeech(): void {
  if (!active.value || !chunks.value.length) return;
  cancel();
  index.value = 0;
  finished.value = false;
  playing.value = true;
  paused.value = false;
  playChunk(0, generation);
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
    usingAudio,
    currentText,
    currentChunk,
    currentSectionLabel,
    currentSectionTitle,
    voiceName,
    progress,
    positionLabel,
    total,
    currentTime,
    duration,
    startSpeech,
    pauseSpeech,
    resumeSpeech,
    stopSpeech,
    nextSpeech,
    previousSpeech,
    jumpToSection,
    restartCurrent,
    restartSpeech,
    seekAudio,
    buildSpeechChunks,
    loadVoices
  };
}
