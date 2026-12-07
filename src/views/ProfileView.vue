<script setup lang="ts">
import { computed, ref } from "vue";
import {
  Bookmark,
  Check,
  ChevronRight,
  Gauge,
  Globe,
  Info,
  Monitor,
  Moon,
  Pencil,
  RotateCcw,
  Sun,
  User,
  Volume2
} from "lucide-vue-next";
import LogoMark from "../components/LogoMark.vue";
import MeditationRow from "../components/MeditationRow.vue";
import {
  bookmarkedEntries,
  completedCount,
  displayName,
  resetProgress,
  setProfile,
  state,
  streak,
  unlockedBadges,
  updateSettings,
  setLanguage,
  getLanguage
} from "../composables/useAppState";
import { useSpeech } from "../composables/useSpeech";
import { showToast } from "../composables/useToast";
import { useI18n } from "../composables/useI18n";
import type { ThemeMode, Language } from "../types";

const speech = useSpeech();
const { italianVoices, portugueseVoices } = speech;
const editingName = ref(false);
const nameDraft = ref(state.profile.name);
const showReset = ref(false);
const { tComputed, t } = useI18n();

const initial = computed(() =>
  (displayName.value || "P").trim().charAt(0).toUpperCase()
);

const themeOptions: Array<{ value: ThemeMode; label: string; icon: typeof Sun }> = [
  { value: "light", label: tComputed("profile.theme_light").value, icon: Sun },
  { value: "dark", label: tComputed("profile.theme_dark").value, icon: Moon },
  { value: "system", label: tComputed("profile.theme_system").value, icon: Monitor }
];

const fontOptions = [
  { value: 0.92, label: "A−" },
  { value: 1, label: "A" },
  { value: 1.12, label: "A+" },
  { value: 1.25, label: "A++" }
];

const rateOptions = [
  { value: 0.85, label: "0,85x" },
  { value: 1, label: "1x" },
  { value: 1.15, label: "1,15x" },
  { value: 1.3, label: "1,3x" }
];

const voiceOptions = computed(() => {
  const lang = getLanguage();
  const voices = lang === "pt" ? portugueseVoices.value : italianVoices.value;
  
  // Categorize voices by gender
  const female: SpeechSynthesisVoice[] = [];
  const male: SpeechSynthesisVoice[] = [];
  const other: SpeechSynthesisVoice[] = [];
  
  for (const voice of voices) {
    const name = voice.name.toLowerCase();
    // Heuristics for gender detection - works for both PT and IT
    if (name.includes("female") || name.includes("feminina") || name.includes("woman") || 
        name.includes("mulher") || name.includes("girl") || name.includes("moça") ||
        // Portuguese female names
        name.includes("lucia") || name.includes("maria") || name.includes("helena") ||
        name.includes("isabel") || name.includes("camila") || name.includes("beatriz") ||
        name.includes("laura") || name.includes("julia") || name.includes("vitoria") ||
        name.includes("giovanna") || name.includes("alice") || name.includes("sofia") ||
        name.includes("raquel") || name.includes("daniela") || name.includes("monica") ||
        name.includes("elisa") || name.includes("carolina") || name.includes("amanda") ||
        name.includes("gabriela") || name.includes("fernanda") || name.includes("patricia") ||
        name.includes("luciana") || name.includes("juliana") || name.includes("priscila") ||
        name.includes("ana") || name.includes("claudia") || name.includes("sandra") ||
        name.includes("paula") || name.includes("tatiana") ||
        name.includes("vera") || name.includes("iris") || name.includes("flavia") ||
        name.includes("renata") || name.includes("simone") || name.includes("adriana") ||
        name.includes("barbara") || name.includes("cristina") ||
        name.includes("larissa") || name.includes("leticia") || name.includes("michele") ||
        name.includes("natalia") || name.includes("vanessa") || name.includes("vania") ||
        // Italian female names
        name.includes("chiara") || name.includes("giulia") || name.includes("francesca") ||
        name.includes("valentina") || name.includes("alessia") || name.includes("elena") ||
        name.includes("sara") || name.includes("aurora") || name.includes("beatrice") ||
        name.includes("gaia") || name.includes("greta") || name.includes("iris") ||
        name.includes("noemi") || name.includes("rebecca") || name.includes("stella") ||
        name.includes("vittoria") || name.includes("elsa") || name.includes("lorenza") ||
        name.includes("nadia") || name.includes("odile") || name.includes("paola") ||
        name.includes("rossana") || name.includes("serena") || name.includes("silvia") ||
        name.includes("tatiana") || name.includes("ursula") || name.includes("valeria") ||
        name.includes("wanda") || name.includes("zara")) {
      female.push(voice);
    } else if (name.includes("male") || name.includes("masculino") || name.includes("man") || 
               name.includes("homem") || name.includes("boy") || name.includes("rapaz") ||
               // Portuguese male names
               name.includes("joao") || name.includes("jose") || name.includes("antonio") ||
               name.includes("carlos") || name.includes("paulo") || name.includes("pedro") ||
               name.includes("lucas") || name.includes("gabriel") || name.includes("rafael") ||
               name.includes("marcelo") || name.includes("rodrigo") || name.includes("bruno") ||
               name.includes("andre") || name.includes("ricardo") || name.includes("fabio") ||
               name.includes("alexandre") || name.includes("marcos") || name.includes("vinicius") ||
               name.includes("felipe") || name.includes("thiago") || name.includes("diego") ||
               name.includes("leonardo") || name.includes("gustavo") || name.includes("henrique") ||
               name.includes("vitor") || name.includes("matheus") || name.includes("guilherme") ||
               name.includes("renan") || name.includes("wagner") || name.includes("edson") ||
               name.includes("alberto") || name.includes("cassio") || name.includes("danilo") ||
               name.includes("emerson") || name.includes("fabiano") || name.includes("giovani") ||
               name.includes("heitor") || name.includes("igor") || name.includes("jairo") ||
               name.includes("kleber") || name.includes("leandro") || name.includes("marcio") ||
               name.includes("nelson") || name.includes("otavio") || name.includes("pablo") ||
               name.includes("quelen") || name.includes("romeu") || name.includes("sandro") ||
               name.includes("tiago") || name.includes("ulisses") || name.includes("valdir") ||
               name.includes("wilson") || name.includes("xavier") || name.includes("yuri") ||
               name.includes("zeca") ||
               // Italian male names
               name.includes("giovanni") || name.includes("luca") || name.includes("matteo") ||
               name.includes("alessandro") || name.includes("leonardo") || name.includes("andrea") ||
               name.includes("lorenzo") || name.includes("riccardo") || name.includes("davide") ||
               name.includes("michele") || name.includes("antonio") || name.includes("francesco") ||
               name.includes("marco") || name.includes("stefano") || name.includes("daniele") ||
               name.includes("federico") || name.includes("simone") || name.includes("nicola") ||
               name.includes("giuseppe") || name.includes("pietro") || name.includes("luca") ||
               name.includes("emanuele") || name.includes("gabriele") || name.includes("filippo") ||
               name.includes("samuele") || name.includes("thomas") || name.includes("damiano") ||
               name.includes("edoardo") || name.includes("niccolo") || name.includes("alberto") ||
               name.includes("stefano") || name.includes("diego") || name.includes("emanuele") ||
               name.includes("vittorio") || name.includes("emanuele") || name.includes("raffaele") ||
               name.includes("giorgio") || name.includes("paolo") || name.includes("carlo") ||
               name.includes("luca") || name.includes("stefano") || name.includes("marco")) {
      male.push(voice);
    } else {
      other.push(voice);
    }
  }
  
  return { female, male, other };
});

const langOptions: Array<{ value: Language; label: string; flag: string }> = [
  { value: "pt", label: tComputed("profile.language_pt").value, flag: "🇧🇷" },
  { value: "it", label: tComputed("profile.language_it").value, flag: "🇮🇹" }
];

async function setLang(lang: Language) {
  await setLanguage(lang);
  showToast(lang === "pt" ? tComputed("common.lang_changed_pt").value : tComputed("common.lang_changed_it").value, "success");
}

function setTheme(theme: ThemeMode) {
  updateSettings({ theme });
}

function setFont(value: number) {
  updateSettings({ fontScale: value });
}

function setRate(value: number) {
  updateSettings({ speechRate: value });
  if (speech.active.value) speech.restartCurrent();
}

function onVoiceChange(event: Event) {
  const value = (event.target as HTMLSelectElement).value;
  updateSettings({ voiceURI: value });
  if (speech.active.value) speech.restartCurrent();
}

function startNameEdit() {
  nameDraft.value = state.profile.name;
  editingName.value = true;
}

function saveName() {
  setProfile({ name: nameDraft.value.trim().slice(0, 40) });
  editingName.value = false;
  showToast(t("profile.name_updated"), "success");
}

function toggleAutoComplete() {
  updateSettings({ autoCompleteListen: !state.settings.autoCompleteListen });
}

function toggleFreeMode() {
  updateSettings({ freeMode: !state.settings.freeMode });
}

function confirmReset() {
  resetProgress();
  showReset.value = false;
  showToast(tComputed("profile.reset_toast").value, "success");
}
</script>

<template>
  <main class="page profile">
    <header class="page-head">
      <p class="eyebrow">CMV Meditações</p>
      <h1 class="display page-head__title">{{ tComputed("profile.title") }}</h1>
      <p class="page-head__sub">
        {{ tComputed("profile.subtitle") }}
      </p>
    </header>

    <section class="user-card card">
      <div class="user-card__avatar">{{ initial }}</div>
      <div class="user-card__body">
        <template v-if="!editingName">
          <strong class="user-card__name">{{ displayName }}</strong>
          <span>{{ tComputed("profile.pilgrim") }}</span>
        </template>
        <form v-else class="user-card__form" @submit.prevent="saveName">
          <input
            v-model="nameDraft"
            class="input user-card__input"
            maxlength="40"
            :placeholder="t('common.your_name')"
            autofocus
            :aria-label="t('common.your_name')"
          />
          <button type="submit" class="icon-btn" :aria-label="t('common.save')">
            <Check :size="18" />
          </button>
        </form>
        <div class="user-card__stats">
          <span><strong>{{ completedCount }}</strong> {{ tComputed("profile.meetings") }}</span>
          <span><strong>{{ streak }}</strong> {{ tComputed("profile.days_streak") }}</span>
          <span><strong>{{ unlockedBadges.length }}</strong> {{ tComputed("profile.achievements") }}</span>
        </div>
      </div>
      <button
        v-if="!editingName"
        type="button"
        class="icon-btn icon-btn--ghost"
        :aria-label="t('profile.edit_name')"
        @click="startNameEdit"
      >
        <Pencil :size="17" />
      </button>
    </section>

    <section class="settings-card card">
      <div class="settings-card__head">
        <span class="settings-card__icon"><Sun :size="18" /></span>
        <div>
          <h2>{{ tComputed("profile.appearance") }}</h2>
          <p>{{ tComputed("profile.appearance_hint") }}</p>
        </div>
      </div>
      <div class="setting-row setting-row--stack">
        <span class="setting-label">{{ tComputed("profile.theme") }}</span>
        <div class="segmented segmented--wide">
          <button
            v-for="option in themeOptions"
            :key="option.value"
            type="button"
            :class="{ 'is-active': state.settings.theme === option.value }"
            @click="setTheme(option.value)"
          >
            <component :is="option.icon" :size="14" />
            {{ option.label }}
          </button>
        </div>
      </div>
      <div class="setting-row setting-row--stack">
        <span class="setting-label">{{ tComputed("profile.font_size") }}</span>
        <div class="segmented segmented--wide">
          <button
            v-for="option in fontOptions"
            :key="option.value"
            type="button"
            :class="{ 'is-active': state.settings.fontScale === option.value }"
            @click="setFont(option.value)"
          >
            {{ option.label }}
          </button>
        </div>
      </div>
    </section>

    <section class="settings-card card">
      <div class="settings-card__head">
        <span class="settings-card__icon"><Volume2 :size="18" /></span>
        <div>
          <h2>{{ tComputed("profile.audio") }}</h2>
          <p>{{ tComputed("profile.audio_hint") }}</p>
        </div>
      </div>

      <div class="setting-row setting-row--stack">
        <label class="setting-label" for="voice-select">{{ tComputed("profile.voice") }}</label>
        <select
          id="voice-select"
          class="input setting-select"
          :value="state.settings.voiceURI"
          @change="onVoiceChange"
        >
          <option value="">{{ t("profile.voice_default") }}</option>
          <optgroup :label="t('profile.female_voices')">
            <option
              v-for="voice in voiceOptions.female"
              :key="voice.voiceURI"
              :value="voice.voiceURI"
            >
              {{ voice.name }} · {{ voice.lang }}
            </option>
          </optgroup>
          <optgroup :label="t('profile.male_voices')">
            <option
              v-for="voice in voiceOptions.male"
              :key="voice.voiceURI"
              :value="voice.voiceURI"
            >
              {{ voice.name }} · {{ voice.lang }}
            </option>
          </optgroup>
          <optgroup :label="t('profile.other_voices')">
            <option
              v-for="voice in voiceOptions.other"
              :key="voice.voiceURI"
              :value="voice.voiceURI"
            >
              {{ voice.name }} · {{ voice.lang }}
            </option>
          </optgroup>
        </select>
        <p class="setting-hint">
          <template v-if="voiceOptions.female.length || voiceOptions.male.length || voiceOptions.other.length">
            <template v-if="getLanguage() === 'pt'">
              {{ tComputed("profile.voice_hint_pt") }}
            </template>
            <template v-else>
              {{ tComputed("profile.voice_hint_it") }}
            </template>
          </template>
          <template v-else>
            {{ tComputed("profile.voice_none") }}
          </template>
        </p>
      </div>

      <div class="setting-row setting-row--stack">
        <span class="setting-label">{{ tComputed("profile.speed") }}</span>
        <div class="segmented segmented--wide">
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
      </div>

      <button type="button" class="setting-row" @click="toggleAutoComplete">
        <span class="setting-row__body">
          <span class="setting-label">{{ tComputed("profile.auto_complete") }}</span>
          <span class="setting-hint">
            {{ tComputed("profile.auto_complete_hint") }}
          </span>
        </span>
        <span
          class="switch"
          :class="{ 'is-on': state.settings.autoCompleteListen }"
          aria-hidden="true"
        />
      </button>
    </section>

    <section class="settings-card card">
      <div class="settings-card__head">
        <span class="settings-card__icon"><Gauge :size="18" /></span>
        <div>
          <h2>{{ tComputed("profile.journey") }}</h2>
          <p>{{ tComputed("profile.journey_hint") }}</p>
        </div>
      </div>

      <button type="button" class="setting-row" @click="toggleFreeMode">
        <span class="setting-row__body">
          <span class="setting-label">{{ tComputed("profile.free_mode") }}</span>
          <span class="setting-hint">
            {{ tComputed("profile.free_mode_hint") }}
          </span>
        </span>
        <span
          class="switch"
          :class="{ 'is-on': state.settings.freeMode }"
          aria-hidden="true"
        />
      </button>

      <div class="setting-row setting-row--stack">
        <span class="setting-label">{{ tComputed("profile.language") }}</span>
        <div class="segmented segmented--wide">
          <button
            v-for="option in langOptions"
            :key="option.value"
            type="button"
            :class="{ 'is-active': getLanguage() === option.value }"
            @click="setLang(option.value)"
          >
            <span class="lang-flag">{{ option.flag }}</span>
            {{ option.label }}
          </button>
        </div>
      </div>

      <button type="button" class="setting-row setting-row--danger" @click="showReset = true">
        <span class="setting-row__body">
          <span class="setting-label">{{ tComputed("profile.reset_journey") }}</span>
          <span class="setting-hint">
            {{ tComputed("profile.reset_confirm") }}
          </span>
        </span>
        <RotateCcw :size="17" />
      </button>
    </section>

    <section class="favorites-section mt-24">
      <div class="section-head">
        <div>
          <p class="eyebrow">{{ tComputed("common.saved") }}</p>
          <h2 class="section-title">{{ tComputed("profile.favorites") }}</h2>
        </div>
        <span class="chip"><Bookmark :size="12" /> {{ bookmarkedEntries.length }}</span>
      </div>
      <div v-if="bookmarkedEntries.length" class="favorites-list card">
        <MeditationRow
          v-for="entry in bookmarkedEntries"
          :key="entry.id"
          :entry="entry"
          show-week
        />
      </div>
      <div v-else class="empty card">
        <Bookmark :size="22" />
        <strong>{{ tComputed("profile.no_favorites") }}</strong>
        <p>{{ tComputed("profile.favorites_hint") }}</p>
      </div>
    </section>

    <section class="links-card card mt-24">
      <RouterLink to="/guia" class="link-row">
        <span class="link-row__icon"><Info :size="17" /></span>
        <span class="link-row__body">
          <strong>{{ tComputed("profile.guide") }}</strong>
          <span>{{ tComputed("guide.ten_steps") }}</span>
        </span>
        <ChevronRight :size="17" />
      </RouterLink>
      <RouterLink to="/sobre" class="link-row">
        <span class="link-row__icon"><User :size="17" /></span>
        <span class="link-row__body">
          <strong>{{ tComputed("profile.about") }}</strong>
          <span>{{ tComputed("profile.about_hint") }}</span>
        </span>
        <ChevronRight :size="17" />
      </RouterLink>
    </section>

    <footer class="profile-footer">
      <LogoMark :size="28" muted />
      <p>
        CMV Meditações · {{ tComputed("profile.version") }} 1.0.0<br />
        {{ tComputed("profile.source") }}<br />
        {{ tComputed("profile.privacy") }}
      </p>
    </footer>

    <Teleport to="body">
      <Transition name="fade">
        <div v-if="showReset" class="modal-backdrop" @click.self="showReset = false">
          <div class="modal card" role="dialog" aria-modal="true" aria-labelledby="reset-title">
            <span class="modal__icon"><RotateCcw :size="22" /></span>
            <h2 id="reset-title" class="display">{{ tComputed("profile.reset_journey") }}?</h2>
            <p>{{ tComputed("profile.reset_confirm") }}</p>
            <div class="modal__actions">
              <button type="button" class="btn btn--outline" @click="showReset = false">
                {{ tComputed("common.cancel") }}
              </button>
              <button type="button" class="btn btn--primary" @click="confirmReset">
                {{ tComputed("profile.reset_button") }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </main>
</template>

<style scoped>
.page-head {
  margin: 4px 0 22px;
}

.page-head__title {
  margin-top: 7px;
  font-size: clamp(2.15rem, 9vw, 2.9rem);
}

.page-head__sub {
  max-width: 36ch;
  margin-top: 10px;
  color: var(--muted);
  font-family: var(--font-body);
  font-size: 0.9rem;
  line-height: 1.65;
}

.user-card {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 17px;
}

.user-card__avatar {
  display: grid;
  width: 58px;
  height: 58px;
  flex: 0 0 58px;
  place-items: center;
  border: 1px solid rgba(201, 164, 92, 0.35);
  border-radius: 50%;
  background:
    radial-gradient(circle at 35% 30%, var(--gold-soft), transparent 65%),
    var(--surface-2);
  color: var(--gold);
  font-family: var(--font-display);
  font-size: 1.65rem;
  font-weight: 600;
}

.user-card__body {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 2px;
}

.user-card__name {
  font-family: var(--font-display);
  font-size: 1.4rem;
  font-weight: 600;
  line-height: 1.05;
}

.user-card__body > span {
  color: var(--muted);
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.user-card__stats {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 7px;
}

.user-card__stats span {
  color: var(--muted);
  font-size: 0.62rem;
}

.user-card__stats strong {
  color: var(--text);
  font-weight: 800;
}

.user-card__form {
  display: flex;
  align-items: center;
  gap: 7px;
}

.user-card__input {
  min-height: 42px;
  padding: 0 12px;
}

.settings-card {
  margin-top: 12px;
  padding: 16px;
}

.settings-card__head {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--line);
}

.settings-card__icon {
  display: grid;
  width: 36px;
  height: 36px;
  flex: 0 0 36px;
  place-items: center;
  border-radius: 11px;
  background: var(--gold-soft);
  color: var(--gold);
}

.settings-card__head h2 {
  font-family: var(--font-display);
  font-size: 1.25rem;
  font-weight: 600;
  line-height: 1.1;
}

.settings-card__head p {
  margin-top: 2px;
  color: var(--muted);
  font-size: 0.68rem;
  line-height: 1.4;
}

.setting-row {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 13px 0;
  border: 0;
  border-bottom: 1px solid var(--line);
  background: transparent;
  text-align: left;
}

.setting-row:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}

.setting-row--stack {
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
}

.setting-row__body {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 2px;
}

.setting-label {
  color: var(--text);
  font-size: 0.78rem;
  font-weight: 800;
}

.setting-hint {
  color: var(--muted);
  font-size: 0.64rem;
  line-height: 1.45;
}

.setting-select {
  min-height: 44px;
  padding: 0 12px;
  font-size: 0.78rem;
}

.segmented--wide {
  display: flex;
  width: 100%;
}

.segmented--wide button {
  flex: 1;
  padding: 0 6px;
  white-space: nowrap;
}

.segmented--wide button svg {
  display: inline-block;
  margin-right: 3px;
  vertical-align: -2px;
}

.lang-flag {
  display: inline-block;
  margin-right: 4px;
  font-size: 1rem;
}

.setting-row--danger {
  color: var(--rose);
}

.setting-row--danger .setting-label {
  color: var(--rose);
}

.section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.section-head .section-title {
  margin-top: 2px;
}

.favorites-list {
  padding: 4px;
}

.favorites-list :deep(.list-row + .list-row) {
  border-top: 1px solid var(--line);
  border-radius: 0;
}

.empty {
  padding: 26px 20px;
}

.empty p {
  max-width: 26ch;
  font-size: 0.72rem;
  line-height: 1.5;
}

.links-card {
  padding: 4px;
}

.link-row {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 13px 12px;
  border-radius: 13px;
}

.link-row:hover {
  background: var(--surface-2);
}

.link-row__icon {
  display: grid;
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
  place-items: center;
  border-radius: 10px;
  background: var(--surface-2);
  color: var(--gold);
}

.link-row__body {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 1px;
}

.link-row__body strong {
  font-size: 0.78rem;
  font-weight: 800;
}

.link-row__body span {
  color: var(--muted);
  font-size: 0.64rem;
}

.profile-footer {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  margin-top: 28px;
  padding: 0 4px;
  color: var(--muted);
}

.profile-footer p {
  font-size: 0.62rem;
  line-height: 1.55;
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: grid;
  padding: 20px;
  place-items: center;
  background: rgba(3, 8, 18, 0.62);
  backdrop-filter: blur(6px);
}

.modal {
  width: min(100%, 380px);
  padding: 22px;
  text-align: center;
}

.modal__icon {
  display: grid;
  width: 50px;
  height: 50px;
  margin: 0 auto 10px;
  place-items: center;
  border-radius: 50%;
  background: rgba(138, 61, 76, 0.12);
  color: var(--rose);
}

.modal h2 {
  font-size: 1.7rem;
}

.modal p {
  margin-top: 8px;
  color: var(--muted);
  font-family: var(--font-body);
  font-size: 0.82rem;
  line-height: 1.55;
}

.modal__actions {
  display: flex;
  gap: 8px;
  margin-top: 18px;
}

.modal__actions .btn {
  flex: 1;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 180ms ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
