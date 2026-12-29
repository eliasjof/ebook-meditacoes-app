<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import {
  ChevronDown,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  X
} from "lucide-vue-next";
import type { Meditation } from "../types";
import { getWeek } from "../data";
import { state, updateSettings } from "../composables/useAppState";
import { useSpeech } from "../composables/useSpeech";
import { useI18n } from "../composables/useI18n";

const { tComputed, t } = useI18n();

const props = defineProps<{
  entry: Meditation;
}>();

const {
  active,
  playing,
  paused,
  finished,
  currentText,
  currentSectionLabel,
  voiceName,
  progress,
  positionLabel,
  error,
  usingAudio,
  isOfficialAudio,
  currentTime,
  duration,
  pauseSpeech,
  resumeSpeech,
  stopSpeech,
  nextSpeech,
  previousSpeech,
  restartSpeech,
  restartCurrent,
  seekAudio
} = useSpeech();

const sheetOpen = ref(false);
const closeButton = ref<HTMLButtonElement | null>(null);
const week = computed(() => getWeek(props.entry.week));
const isExternal = computed(
  () => Boolean(props.entry.source && props.entry.source.id !== "cmv")
);

const progressPercent = computed(() => Math.round(progress.value * 100));
const recordedHint = computed(() =>
  tComputed(isExternal.value ? "audio.daily_recorded_hint" : "audio.recorded_hint").value
);
const listenHint = computed(() =>
  tComputed(isExternal.value ? "audio.daily_hint" : "audio.hint").value
);
const voiceLabel = computed(() => {
  if (!usingAudio.value) return voiceName.value;
  return isOfficialAudio.value
    ? tComputed("audio.official_narration").value
    : tComputed("audio.recorded_narration").value;
});
const displayText = computed(
  () => currentText.value || tComputed("audio.tap_to_listen").value
);

function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function handleSeek(event: MouseEvent | TouchEvent): void {
  if (!usingAudio.value || !duration.value) return;
  const trackEl = event.currentTarget as HTMLElement;
  const rect = trackEl.getBoundingClientRect();
  const clientX = "touches" in event ? event.touches[0].clientX : event.clientX;
  const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  seekAudio(ratio * duration.value);
}

const bars = [
  10, 18, 26, 15, 34, 22, 40, 28, 14, 32, 20, 38, 24, 12, 30, 18, 36, 22, 42,
  16, 28, 20, 34, 14, 26, 18, 38, 24
];

const rateOptions = [
  { value: 0.85, label: "0,85x" },
  { value: 1, label: "1x" },
  { value: 1.15, label: "1,15x" },
  { value: 1.3, label: "1,3x" }
];

function togglePlay() {
  if (finished.value) {
    restartSpeech();
    return;
  }
  if (playing.value) pauseSpeech();
  else resumeSpeech();
}

function setRate(value: number) {
  updateSettings({ speechRate: value });
  if (playing.value || paused.value) restartCurrent();
}

function openSheet() {
  sheetOpen.value = true;
}

function closeSheet() {
  sheetOpen.value = false;
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === "Escape" && sheetOpen.value) closeSheet();
}

watch(sheetOpen, async (open) => {
  document.body.style.overflow = open ? "hidden" : "";
  if (open) {
    await nextTick();
    closeButton.value?.focus();
  }
});

if (typeof window !== "undefined") {
  window.addEventListener("keydown", handleKeydown);
}

onBeforeUnmount(() => {
  document.body.style.overflow = "";
  window.removeEventListener("keydown", handleKeydown);
});
</script>

<template>
  <div v-if="active" class="audio-player">
    <div class="audio-bar">
      <button
        type="button"
        class="audio-bar__play"
        :aria-label="playing ? t('audio.pause') : t('audio.play')"
        @click="togglePlay"
      >
        <Pause v-if="playing" :size="19" fill="currentColor" />
        <Play v-else :size="19" fill="currentColor" />
      </button>

      <button type="button" class="audio-bar__body" @click="openSheet">
        <span class="audio-bar__label">
          <Volume2 :size="11" />
          {{ finished ? tComputed("audio.finished") : currentSectionLabel || tComputed("audio.meditation") }}
        </span>
        <span class="audio-bar__text">{{ displayText }}</span>
        <span class="audio-bar__track" @click="handleSeek">
          <i :style="{ width: `${progressPercent}%` }" />
        </span>
      </button>

      <span class="audio-bar__position">{{ positionLabel }}</span>

      <button
        type="button"
        class="audio-bar__icon"
        :aria-label="t('audio.expand')"
        @click="openSheet"
      >
        <Maximize2 :size="16" />
      </button>
      <button
        type="button"
        class="audio-bar__icon"
        :aria-label="t('audio.close')"
        @click="stopSpeech"
      >
        <X :size="17" />
      </button>
    </div>

    <Teleport to="body">
      <Transition name="sheet">
        <div
          v-if="sheetOpen"
          class="speech-sheet"
          role="dialog"
          aria-modal="true"
          :aria-label="t('audio.listening_mode')"
        >
          <img
            :src="`/images/${week.artwork}`"
            alt=""
            class="speech-sheet__bg"
          />
          <div class="speech-sheet__veil" aria-hidden="true" />

          <div class="speech-sheet__content">
            <header class="speech-sheet__top">
              <div>
                <p class="speech-sheet__eyebrow">{{ tComputed("audio.listening_mode") }}</p>
                <span class="speech-sheet__voice">
                  <Volume2 :size="12" />
                  {{ voiceLabel }}
                </span>
              </div>
              <button
                ref="closeButton"
                type="button"
                class="speech-sheet__close"
                :aria-label="t('audio.close_sheet')"
                @click="closeSheet"
              >
                <ChevronDown :size="23" />
              </button>
            </header>

            <div class="speech-sheet__art">
              <img
                :src="`/images/${week.artwork}`"
                :alt="`${week.artworkTitle}, ${week.artist}`"
              />
            </div>

            <div class="speech-sheet__text">
              <p class="speech-sheet__section">
                {{ currentSectionLabel || tComputed("audio.meditation") }}
              </p>
              <h2 class="speech-sheet__title">{{ entry.title }}</h2>

              <div class="waveform" :class="{ 'is-playing': playing }" aria-hidden="true">
                <span
                  v-for="(height, index) in bars"
                  :key="index"
                  :style="{ height: `${height}px`, animationDelay: `${index * -0.08}s` }"
                />
              </div>

              <p class="speech-sheet__current" aria-live="off">
                {{ displayText }}
              </p>

              <p v-if="error" class="speech-sheet__error">{{ error }}</p>

              <div class="speech-sheet__progress">
                <span
                  class="speech-sheet__track"
                  @click="handleSeek"
                >
                  <i :style="{ width: `${progressPercent}%` }" />
                </span>
                <span class="speech-sheet__position">
                  {{ usingAudio && duration ? `${formatTime(currentTime)} / ${formatTime(duration)}` : positionLabel }}
                </span>
              </div>
            </div>

            <div class="speech-sheet__controls">
              <button
                type="button"
                class="speech-control"
                :aria-label="t('audio.previous')"
                @click="previousSpeech"
              >
                <SkipBack :size="23" />
              </button>
              <button
                type="button"
                class="speech-control speech-control--main"
                :aria-label="finished ? t('audio.restart') : playing ? t('audio.pause_short') : t('audio.continue_short')"
                @click="togglePlay"
              >
                <RotateCcw v-if="finished" :size="28" />
                <Pause v-else-if="playing" :size="29" fill="currentColor" />
                <Play v-else :size="29" fill="currentColor" />
              </button>
              <button
                type="button"
                class="speech-control"
                :aria-label="t('audio.next')"
                @click="nextSpeech"
              >
                <SkipForward :size="23" />
              </button>
            </div>

            <p class="speech-sheet__recorded">
              {{ recordedHint }}
            </p>

            <div class="speech-sheet__rates" :aria-label="t('audio.speed')">
              <button
                v-for="option in rateOptions"
                :key="option.value"
                type="button"
                :class="{ 'is-active': state.settings.speechRate === option.value }"
                @click="setRate(option.value)"
              >
                {{ option.label }}
              </button>
            </div>

            <p class="speech-sheet__hint">
              {{ listenHint }}
            </p>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.audio-player {
  position: fixed;
  z-index: 50;
  right: 0;
  bottom: calc(12px + env(safe-area-inset-bottom));
  left: 0;
  width: min(100% - 24px, 536px);
  margin: 0 auto;
}

.audio-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: color-mix(in srgb, var(--surface) 92%, transparent);
  box-shadow: var(--shadow-md);
  backdrop-filter: blur(18px);
}

.audio-bar__play {
  display: grid;
  width: 44px;
  height: 44px;
  flex: 0 0 44px;
  place-items: center;
  border: 0;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--gold-bright), var(--gold));
  color: #1b160d;
  box-shadow: 0 6px 16px rgba(169, 127, 55, 0.25);
}

.audio-bar__body {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  padding: 0;
  border: 0;
  background: transparent;
  text-align: left;
}

.audio-bar__label {
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--gold);
  font-size: 0.55rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.audio-bar__text {
  overflow: hidden;
  color: var(--text);
  font-family: var(--font-body);
  font-size: 0.7rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.audio-bar__track {
  display: block;
  height: 3px;
  margin-top: 2px;
  overflow: hidden;
  border-radius: 999px;
  background: var(--surface-2);
}

.audio-bar__track i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--gold);
  transition: width 400ms linear;
}

.audio-bar__position {
  color: var(--muted);
  font-size: 0.56rem;
  font-weight: 700;
  white-space: nowrap;
}

.audio-bar__icon {
  display: grid;
  width: 30px;
  height: 30px;
  flex: 0 0 30px;
  place-items: center;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--muted);
}

.audio-bar__icon:hover {
  background: var(--surface-2);
  color: var(--text);
}

/* Expanded sheet */
.speech-sheet {
  position: fixed;
  inset: 0;
  z-index: 80;
  overflow: hidden;
  background: #071226;
  color: #f7f1e5;
}

.speech-sheet__bg {
  position: absolute;
  inset: -8%;
  width: 116%;
  height: 116%;
  object-fit: cover;
  filter: blur(26px) saturate(0.8);
  opacity: 0.55;
}

.speech-sheet__veil {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, rgba(5, 12, 26, 0.42) 0%, rgba(5, 12, 26, 0.76) 42%, #071226 82%),
    radial-gradient(80% 40% at 50% 0%, rgba(201, 164, 92, 0.18), transparent 65%);
}

.speech-sheet__content {
  position: relative;
  z-index: 1;
  display: flex;
  width: 100%;
  max-width: 560px;
  height: 100dvh;
  margin: 0 auto;
  flex-direction: column;
  padding: max(16px, env(safe-area-inset-top)) 22px calc(18px + env(safe-area-inset-bottom));
  overflow-y: auto;
}

.speech-sheet__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.speech-sheet__eyebrow {
  color: #d9b56a;
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.speech-sheet__voice {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-top: 4px;
  color: rgba(247, 241, 229, 0.48);
  font-size: 0.58rem;
}

.speech-sheet__close {
  display: grid;
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
  place-items: center;
  border: 1px solid rgba(247, 241, 229, 0.16);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.06);
  color: #f7f1e5;
}

.speech-sheet__art {
  width: min(58vw, 230px);
  margin: 22px auto 18px;
  overflow: hidden;
  border: 1px solid rgba(201, 164, 92, 0.35);
  border-radius: 22px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
}

.speech-sheet__art img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
}

.speech-sheet__text {
  text-align: center;
}

.speech-sheet__section {
  color: #d9b56a;
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.speech-sheet__title {
  margin-top: 4px;
  font-family: var(--font-display);
  font-size: clamp(1.8rem, 7vw, 2.4rem);
  font-weight: 500;
  line-height: 1.02;
  text-wrap: balance;
}

.speech-sheet__italian {
  margin-top: 4px;
  color: rgba(247, 241, 229, 0.5);
  font-family: var(--font-body);
  font-size: 0.7rem;
  font-style: italic;
}

.waveform {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  height: 48px;
  margin: 18px auto 8px;
  opacity: 0.5;
}

.waveform span {
  width: 3px;
  border-radius: 999px;
  background: linear-gradient(180deg, #f0d9a4, #b98d43);
  transform: scaleY(0.5);
  transition: transform 300ms ease;
}

.waveform.is-playing span {
  animation: wave 1.4s ease-in-out infinite alternate;
}

.speech-sheet__current {
  min-height: 3.2em;
  max-width: 34ch;
  margin: 0 auto;
  color: rgba(247, 241, 229, 0.78);
  font-family: var(--font-body);
  font-size: 0.86rem;
  font-style: italic;
  line-height: 1.6;
  text-wrap: pretty;
}

.speech-sheet__error {
  margin-top: 10px;
  color: #f0b3bd;
  font-size: 0.72rem;
}

.speech-sheet__progress {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 18px auto 0;
  width: min(100%, 360px);
}

.speech-sheet__track {
  height: 4px;
  flex: 1;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(247, 241, 229, 0.14);
}

.speech-sheet__track i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #f0d9a4, #c9a45c);
  transition: width 400ms linear;
}

.speech-sheet__position {
  color: rgba(247, 241, 229, 0.5);
  font-size: 0.58rem;
  font-weight: 700;
  white-space: nowrap;
}

.speech-sheet__controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 28px;
  margin: 20px 0 14px;
}

.speech-control {
  display: grid;
  width: 50px;
  height: 50px;
  place-items: center;
  border: 1px solid rgba(247, 241, 229, 0.16);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.05);
  color: #f7f1e5;
}

.speech-control--main {
  width: 74px;
  height: 74px;
  border: 0;
  background: linear-gradient(135deg, #f0d9a4, #b98d43);
  color: #1b160d;
  box-shadow: 0 14px 34px rgba(201, 164, 92, 0.3);
}

.speech-sheet__rates {
  display: flex;
  justify-content: center;
  gap: 5px;
  margin-top: 2px;
}

.speech-sheet__rates button {
  min-height: 30px;
  padding: 0 11px;
  border: 1px solid rgba(247, 241, 229, 0.14);
  border-radius: 999px;
  background: transparent;
  color: rgba(247, 241, 229, 0.55);
  font-size: 0.62rem;
  font-weight: 800;
}

.speech-sheet__rates button.is-active {
  border-color: transparent;
  background: rgba(201, 164, 92, 0.2);
  color: #f0d9a4;
}

.speech-sheet__hint {
  max-width: 34ch;
  margin: 16px auto 0;
  color: rgba(247, 241, 229, 0.35);
  font-size: 0.58rem;
  line-height: 1.5;
  text-align: center;
}

.speech-sheet__recorded {
  max-width: 38ch;
  margin: 14px auto 0;
  color: rgba(247, 241, 229, 0.45);
  font-size: 0.58rem;
  font-weight: 600;
  line-height: 1.5;
  text-align: center;
}

.sheet-enter-active,
.sheet-leave-active {
  transition:
    opacity 240ms ease,
    transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
}

.sheet-enter-from,
.sheet-leave-to {
  opacity: 0;
  transform: translateY(24px);
}

@keyframes wave {
  0% {
    transform: scaleY(0.35);
  }
  100% {
    transform: scaleY(1);
  }
}

@media (max-height: 720px) {
  .speech-sheet__art {
    width: min(42vw, 150px);
    margin: 12px auto;
  }
  .speech-sheet__title {
    font-size: 1.6rem;
  }
  .waveform {
    margin: 10px auto 4px;
  }
}
</style>
