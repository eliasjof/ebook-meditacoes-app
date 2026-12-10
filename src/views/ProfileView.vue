<script setup lang="ts">
import { computed, ref } from "vue";
import {
  Bookmark,
  Check,
  ChevronRight,
  Database,
  Download,
  ExternalLink,
  Gauge,
  Globe,
  Info,
  Monitor,
  Moon,
  NotebookPen,
  Pencil,
  RotateCcw,
  Sun,
  Upload,
  User,
  Volume2
} from "lucide-vue-next";
import LogoMark from "../components/LogoMark.vue";
import MeditationRow from "../components/MeditationRow.vue";
import {
  bookmarkedEntries,
  completedCount,
  displayName,
  exportBackupJSON,
  mergeBackup,
  resetProgress,
  setProfile,
  state,
  streak,
  unlockedBadges,
  updateSettings,
  setLanguage
} from "../composables/useAppState";
import { useSpeech } from "../composables/useSpeech";
import { showToast } from "../composables/useToast";
import { useI18n } from "../composables/useI18n";
import type { ThemeMode, Language } from "../types";

const speech = useSpeech();
const editingName = ref(false);
const nameDraft = ref(state.profile.name);
const showReset = ref(false);
const fileInput = ref<HTMLInputElement | null>(null);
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

function exportData() {
  const blob = new Blob([exportBackupJSON()], {
    type: "application/json;charset=utf-8"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `cmv-meditacoes-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast(tComputed("profile.export_done").value, "success");
}

function openImportPicker() {
  fileInput.value?.click();
}

async function onImportFile(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (!file) return;
  try {
    const parsed: unknown = JSON.parse(await file.text());
    const result = mergeBackup(parsed);
    showToast(
      `${t("profile.import_done")} ${result.progress} ${t("profile.meetings")}, ${result.journal} ${t("notebook.entries")}.`,
      "success"
    );
  } catch {
    showToast(tComputed("profile.import_error").value, "error");
  }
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
        <span class="setting-label">{{ tComputed("profile.voice") }}</span>
        <p class="setting-voice">
          <Volume2 :size="15" />
          {{ tComputed("profile.voice_recorded") }}
        </p>
        <p class="setting-hint">{{ tComputed("profile.voice_recorded_hint") }}</p>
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
            :class="{ 'is-active': state.settings.language === option.value }"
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

    <section class="settings-card card">
      <div class="settings-card__head">
        <span class="settings-card__icon"><Database :size="18" /></span>
        <div>
          <h2>{{ tComputed("profile.data") }}</h2>
          <p>{{ tComputed("profile.data_hint") }}</p>
        </div>
      </div>

      <button type="button" class="setting-row" @click="exportData">
        <span class="setting-row__body">
          <span class="setting-label">{{ tComputed("profile.export") }}</span>
          <span class="setting-hint">
            {{ tComputed("profile.export_hint") }}
          </span>
        </span>
        <Download :size="17" />
      </button>

      <button type="button" class="setting-row" @click="openImportPicker">
        <span class="setting-row__body">
          <span class="setting-label">{{ tComputed("profile.import") }}</span>
          <span class="setting-hint">
            {{ tComputed("profile.import_hint") }}
          </span>
        </span>
        <Upload :size="17" />
      </button>

      <input
        ref="fileInput"
        type="file"
        accept="application/json,.json"
        class="sr-only"
        @change="onImportFile"
      />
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
      <a
        href="https://www.villaregia.org/#"
        target="_blank"
        rel="noopener noreferrer"
        class="link-row"
      >
        <span class="link-row__icon"><Globe :size="17" /></span>
        <span class="link-row__body">
          <strong>{{ tComputed("profile.villaregia") }}</strong>
          <span>{{ tComputed("profile.villaregia_hint") }}</span>
        </span>
        <ExternalLink :size="17" />
      </a>
      <RouterLink to="/caderno" class="link-row">
        <span class="link-row__icon"><NotebookPen :size="17" /></span>
        <span class="link-row__body">
          <strong>{{ tComputed("profile.notebook") }}</strong>
          <span>{{ tComputed("profile.notebook_hint") }}</span>
        </span>
        <ChevronRight :size="17" />
      </RouterLink>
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

.setting-voice {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: var(--text-soft);
  font-size: 0.76rem;
  font-weight: 700;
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
