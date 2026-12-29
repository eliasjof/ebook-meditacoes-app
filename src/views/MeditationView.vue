<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Focus,
  Headphones,
  Home,
  Lock,
  Minus,
  PenLine,
  Play,
  Plus,
  Share2,
  Sparkles,
  Square,
  Trash2,
  Trophy,
  Volume2
} from "lucide-vue-next";
import SectionBlock from "../components/SectionBlock.vue";
import AudioPlayer from "../components/AudioPlayer.vue";
import CelebrationModal from "../components/CelebrationModal.vue";
import ProgressRing from "../components/ProgressRing.vue";
import LogoMark from "../components/LogoMark.vue";
import {
  completedCount,
  daysUntil,
  deleteJournalEntry,
  getJournalEntry,
  hasListened,
  hasRead,
  isBookmarked,
  isUnlocked,
  markComplete,
  saveJournalEntry,
  state,
  streak,
  toggleBookmark,
  unmarkComplete,
  updateSettings
} from "../composables/useAppState";
import {
  getMeditation,
  getNextMeditation,
  getWeek
} from "../data";
import { formatLongDate, formatShortDate } from "../utils/date";
import { showToast } from "../composables/useToast";
import { useSpeech } from "../composables/useSpeech";
import { useI18n } from "../composables/useI18n";
import type { BadgeDefinition, Meditation } from "../types";

const { tComputed, t } = useI18n();

const route = useRoute();
const router = useRouter();

const {
  supported: speechSupported,
  active: speechActive,
  playing,
  paused,
  finished,
  startSpeech,
  pauseSpeech,
  resumeSpeech,
  stopSpeech,
  restartSpeech,
  jumpToSection,
  buildSpeechChunks,
  total: speechTotal
} = useSpeech();

const entry = computed<Meditation | undefined>(() =>
  getMeditation(String(route.params.id))
);
const week = computed(() => (entry.value ? getWeek(entry.value.week) : null));
const isExternal = computed(
  () => Boolean(entry.value?.source && entry.value.source.id !== "cmv")
);
const entryContext = computed(() => {
  if (!entry.value) return "";
  return entry.value.source
    ? entry.value.source.label
    : `${t("journey.week")} ${entry.value.week}`;
});
const longTitle = computed(() => (entry.value?.title.length ?? 0) > 42);
const locked = computed(
  () => Boolean(entry.value) && !isUnlocked(entry.value as Meditation)
);
const wait = computed(() =>
  entry.value ? daysUntil(entry.value) : 0
);
const readDone = computed(() =>
  entry.value ? hasRead(entry.value.id) : false
);
const listenDone = computed(() =>
  entry.value ? hasListened(entry.value.id) : false
);
const completed = computed(() => readDone.value || listenDone.value);
const bookmarked = computed(() =>
  entry.value ? isBookmarked(entry.value.id) : false
);
const nextAvailable = computed(() => {
  if (!entry.value) return null;
  const next = getNextMeditation(entry.value.id);
  return next && isUnlocked(next) ? next : null;
});

const articleRef = ref<HTMLElement | null>(null);
const scrollProgress = ref(0);
const isScrolled = ref(false);
const activeSection = ref("preparation");
const focusMode = ref(false);

const fullChunkCount = computed(() =>
  entry.value ? buildSpeechChunks(entry.value).length : 0
);
const isFullSpeech = computed(
  () =>
    speechActive.value &&
    fullChunkCount.value > 0 &&
    speechTotal.value >= fullChunkCount.value
);

const showCelebration = ref(false);
const celebrationMode = ref<"read" | "listen">("read");
const newBadges = ref<BadgeDefinition[]>([]);
const celebrationStreak = ref(0);
const celebrationCompleted = ref(0);

/* Spiritual journal ------------------------------------------------- */

const journalText = ref("");
const journalWord = ref("");
const journalSavedAt = ref<string | null>(null);
const confirmJournalDelete = ref(false);
let journalTimer: ReturnType<typeof setTimeout> | undefined;
let pendingJournal: { id: string; text: string; word: string } | null = null;

const journalExisting = computed(() =>
  entry.value ? Boolean(getJournalEntry(entry.value.id)) : false
);

const journalTime = computed(() => {
  if (!journalSavedAt.value) return "";
  return new Date(journalSavedAt.value).toLocaleTimeString(
    state.settings.language === "it" ? "it-IT" : "pt-BR",
    { hour: "2-digit", minute: "2-digit" }
  );
});

function syncJournal() {
  const existing = entry.value ? getJournalEntry(entry.value.id) : null;
  journalText.value = existing?.text ?? "";
  journalWord.value = existing?.word ?? "";
  journalSavedAt.value = existing?.updatedAt ?? null;
  confirmJournalDelete.value = false;
}

function saveSnapshot(
  id: string,
  text: string,
  word: string,
  notify: boolean
): boolean {
  const changed = saveJournalEntry(id, text, word);
  if (entry.value?.id === id) {
    const saved = getJournalEntry(id);
    journalSavedAt.value = saved?.updatedAt ?? null;
  }
  if (notify) {
    showToast(
      changed ? t("journal.saved") : t("journal.deleted"),
      "success"
    );
  }
  return changed;
}

function flushPendingJournal() {
  clearTimeout(journalTimer);
  if (!pendingJournal) return;
  const snapshot = pendingJournal;
  pendingJournal = null;
  saveSnapshot(snapshot.id, snapshot.text, snapshot.word, false);
}

function persistJournal(notify: boolean) {
  if (!entry.value) return false;
  clearTimeout(journalTimer);
  pendingJournal = null;
  return saveSnapshot(
    entry.value.id,
    journalText.value,
    journalWord.value,
    notify
  );
}

function saveJournalNow() {
  persistJournal(true);
}

function scheduleJournalSave() {
  if (!entry.value) return;
  clearTimeout(journalTimer);
  const id = entry.value.id;
  const text = journalText.value;
  const word = journalWord.value;
  pendingJournal = { id, text, word };
  journalTimer = setTimeout(() => {
    pendingJournal = null;
    saveSnapshot(id, text, word, false);
  }, 900);
}

function removeJournal() {
  if (!entry.value) return;
  clearTimeout(journalTimer);
  pendingJournal = null;
  deleteJournalEntry(entry.value.id);
  journalText.value = "";
  journalWord.value = "";
  journalSavedAt.value = null;
  confirmJournalDelete.value = false;
  showToast(t("journal.deleted"), "success");
}

watch(
  entry,
  () => {
    flushPendingJournal();
    syncJournal();
  },
  { immediate: true }
);

function updateScroll() {
  isScrolled.value = window.scrollY > 84;
  const article = articleRef.value;
  if (!article) return;
  const rect = article.getBoundingClientRect();
  const articleTop = rect.top + window.scrollY;
  const total = Math.max(1, article.offsetHeight - window.innerHeight * 0.4);
  const scrolled = window.scrollY - articleTop + window.innerHeight * 0.2;
  scrollProgress.value = Math.min(1, Math.max(0, scrolled / total));

  const sections = article.querySelectorAll<HTMLElement>(".reading-section");
  let current = activeSection.value;
  sections.forEach((section) => {
    if (section.getBoundingClientRect().top <= 170) {
      current = section.id.replace("section-", "");
    }
  });
  activeSection.value = current;
}

function scrollToSection(slug: string) {
  const element = document.getElementById(`section-${slug}`);
  if (!element) return;
  const top = element.getBoundingClientRect().top + window.scrollY - 112;
  window.scrollTo({ top, behavior: "smooth" });
  if (speechActive.value && playing.value) jumpToSection(slug);
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function goBack() {
  if (window.history.length > 1) router.back();
  else router.push("/caminho");
}

function toggleBookmarkState() {
  if (!entry.value) return;
  const added = toggleBookmark(entry.value.id);
  showToast(
    added ? t("meditation.saved_toast") : t("meditation.removed_toast"),
    "success"
  );
}

async function shareMeditation() {
  if (!entry.value) return;
  const data = {
    title: `${entry.value.title} · CMV Meditações`,
    text: entry.value.excerpt,
    url: window.location.href
  };
  try {
    if (navigator.share) {
      await navigator.share(data);
    } else {
      await navigator.clipboard.writeText(data.url);
      showToast(t("meditation.link_copied"), "success");
    }
  } catch {
    // Sharing was cancelled. Nothing to do.
  }
}

function listen() {
  if (!entry.value) return;
  if (!speechSupported) {
    showToast(
      t("meditation.speech_unavailable"),
      "error"
    );
    return;
  }
  const fullChunks = buildSpeechChunks(entry.value);
  if (speechActive.value) {
    // A single section is playing: the main button restarts the whole meditation.
    if (speechTotal.value < fullChunks.length) {
      startSpeech(fullChunks, {
        dayId: entry.value.id,
        onFinish: handleSpeechFinish
      });
      return;
    }
    if (finished.value) restartSpeech();
    else if (playing.value) pauseSpeech();
    else resumeSpeech();
    return;
  }
  startSpeech(fullChunks, {
    dayId: entry.value.id,
    onFinish: handleSpeechFinish
  });
}

function handleSpeechFinish() {
  if (!entry.value) return;
  if (state.settings.autoCompleteListen && !hasListened(entry.value.id)) {
    complete("listen");
  } else {
    showToast(t("meditation.audio_done"), "success");
  }
}

function complete(mode: "read" | "listen") {
  if (!entry.value) return;
  if (speechActive.value && playing.value) pauseSpeech();
  const result = markComplete(entry.value.id, mode);
  if (!result) return;
  celebrationMode.value = mode;
  newBadges.value = result.newBadges;
  celebrationStreak.value = result.streak;
  celebrationCompleted.value = result.completedCount;
  showCelebration.value = true;
}

function undoCompletion() {
  if (!entry.value) return;
  unmarkComplete(entry.value.id);
  showToast(t("meditation.progress_removed"));
}

function closeCelebration() {
  showCelebration.value = false;
}

function goToNext(next: Meditation) {
  showCelebration.value = false;
  router.push({ name: "meditation", params: { id: next.id } });
}

function goToProgress() {
  showCelebration.value = false;
  router.push("/progresso");
}

function enableFreeMode() {
  updateSettings({ freeMode: true });
  showToast(t("meditation.free_enabled"), "success");
}

function adjustFont(direction: 1 | -1) {
  const steps = [0.92, 1, 1.12, 1.25, 1.35];
  const current = state.settings.fontScale;
  let closest = 1;
  let distance = Number.POSITIVE_INFINITY;
  steps.forEach((step) => {
    const diff = Math.abs(step - current);
    if (diff < distance) {
      distance = diff;
      closest = step;
    }
  });
  const index = steps.indexOf(closest);
  const nextIndex = Math.min(steps.length - 1, Math.max(0, index + direction));
  updateSettings({ fontScale: steps[nextIndex] });
}

function toggleFocus() {
  focusMode.value = !focusMode.value;
}

onMounted(() => {
  window.addEventListener("scroll", updateScroll, { passive: true });
  window.addEventListener("resize", updateScroll);
  updateScroll();
});

onBeforeUnmount(() => {
  flushPendingJournal();
  window.removeEventListener("scroll", updateScroll);
  window.removeEventListener("resize", updateScroll);
  stopSpeech();
});
</script>

<template>
  <main v-if="!entry" class="page not-found">
    <button type="button" class="icon-btn" :aria-label="t('common.back')" @click="goBack">
      <ArrowLeft :size="19" />
    </button>
    <div class="empty">
      <strong>{{ tComputed("meditation.not_found") }}</strong>
      <p>{{ tComputed("meditation.not_found_text") }}</p>
      <RouterLink to="/caminho" class="btn btn--primary">{{ tComputed("meditation.go_to_path") }}</RouterLink>
    </div>
  </main>

  <main v-else-if="locked" class="locked-page">
    <header class="locked-top">
      <button type="button" class="icon-btn" :aria-label="t('common.back')" @click="goBack">
        <ArrowLeft :size="19" />
      </button>
      <span class="locked-top__label">{{ tComputed("meditation.future") }}</span>
    </header>
    <div class="locked-content">
      <div class="locked-art">
        <img
          v-if="week"
          :src="`/images/${week.artwork}`"
          :alt="`${week.artworkTitle}, ${week.artist}`"
        />
        <div class="locked-art__veil" />
        <span class="locked-art__icon"><Lock :size="26" /></span>
      </div>
      <p class="eyebrow">{{ formatLongDate(entry.date) }}</p>
      <h1 class="display locked-title">{{ entry.title }}</h1>
      <p class="locked-text">
        <template v-if="wait === 1">{{ t("common.opens_tomorrow") }}</template>
        <template v-else>{{ t("common.opens_in") }} {{ wait }} {{ t("common.days") }}.</template>
        {{ t("meditation.wait_text") }}
      </p>
      <div class="locked-actions">
        <button type="button" class="btn btn--primary btn--full" @click="enableFreeMode">
          <Lock :size="16" /> {{ tComputed("meditation.enable_free") }}
        </button>
        <button type="button" class="btn btn--outline btn--full" @click="goBack">
          {{ tComputed("meditation.back_to_path") }}
        </button>
      </div>
      <p class="locked-note">
        {{ tComputed("meditation.free_note") }}
      </p>
    </div>
  </main>

  <main v-else class="reading-page" :class="{ 'is-focus': focusMode }">
    <header class="reading-top" :class="{ 'is-solid': isScrolled }">
      <div class="reading-top__bar">
        <button type="button" class="icon-btn icon-btn--ghost" :aria-label="t('common.back')" @click="goBack">
          <ArrowLeft :size="20" />
        </button>
        <span class="reading-top__title">{{ entry.title }}</span>
        <div class="reading-top__actions">
          <button
            type="button"
            class="icon-btn icon-btn--ghost"
            :aria-label="bookmarked ? t('meditation.remove_favorite') : t('meditation.save_favorite')"
            :class="{ 'is-active': bookmarked }"
            @click="toggleBookmarkState"
          >
            <Bookmark :size="19" :fill="bookmarked ? 'currentColor' : 'none'" />
          </button>
          <button type="button" class="icon-btn icon-btn--ghost" :aria-label="t('meditation.share')" @click="shareMeditation">
            <Share2 :size="18" />
          </button>
          <button type="button" class="icon-btn icon-btn--ghost" :aria-label="t('meditation.listen_meditation')" @click="listen">
            <Volume2 :size="19" />
          </button>
        </div>
      </div>
      <span class="reading-top__progress" :style="{ width: `${scrollProgress * 100}%` }" />
    </header>

    <header class="reading-hero">
      <img
        v-if="week"
        :src="`/images/${week.artwork}`"
        :alt="`${week.artworkTitle}, ${week.artist}`"
        class="reading-hero__image"
      />
      <div class="reading-hero__veil" aria-hidden="true" />
      <div class="reading-hero__content">
        <div class="reading-hero__chips">
          <span class="chip chip--glass">
            <Sparkles :size="11" />
            {{ entryContext }}
          </span>
          <span v-if="entry.source" class="chip chip--glass">
            {{ entry.source.name }}
          </span>
          <span class="chip chip--glass">{{ entry.weekday }}</span>
          <span class="chip chip--glass">{{ formatShortDate(entry.date) }}</span>
        </div>
        <h1
          class="display reading-hero__title"
          :class="{ 'is-long': longTitle }"
        >
          {{ entry.title }}
        </h1>
        <p class="reading-hero__gospel">{{ entry.gospelRef }}</p>
        <div class="reading-hero__meta">
          <span><Clock :size="13" /> {{ entry.minutes }} min</span>
          <span>
            <BookOpen :size="13" /> {{ entry.sections.length }}
            {{ isExternal ? t("common.sections") : t("common.steps") }}
          </span>
          <span><Headphones :size="13" /> {{ t("common.audio") }}</span>
        </div>
        <button type="button" class="reading-hero__listen" @click="listen">
          <Square
            v-if="isFullSpeech && playing"
            :size="15"
            fill="currentColor"
          />
          <Play v-else :size="17" fill="currentColor" />
          <span class="reading-hero__listen-label">
            {{
              isFullSpeech && playing
                ? tComputed("common.pause")
                : tComputed("meditation.listen_all")
            }}
          </span>
          <span class="reading-hero__listen-hint">
            {{ tComputed("meditation.listen_all_hint") }}
          </span>
        </button>
      </div>
    </header>

    <nav class="section-nav" :aria-label="t('meditation.sections_nav')">
      <div class="section-chips">
        <button
          v-for="section in entry.sections"
          :key="section.slug"
          type="button"
          class="section-chip"
          :class="{ 'is-active': activeSection === section.slug }"
          @click="scrollToSection(section.slug)"
        >
          <span>{{ section.number }}</span>
          {{ section.label }}
        </button>
      </div>
      <div class="reading-controls">
        <button type="button" class="reading-control" :aria-label="t('common.decrease_text')" @click="adjustFont(-1)">
          <Minus :size="15" />
        </button>
        <button type="button" class="reading-control" :aria-label="t('common.increase_text')" @click="adjustFont(1)">
          <Plus :size="15" />
        </button>
        <button
          type="button"
          class="reading-control"
          :class="{ 'is-active': focusMode }"
          :aria-label="focusMode ? t('common.exit_focus') : t('common.focus_mode')"
          @click="toggleFocus"
        >
          <Focus :size="16" />
        </button>
      </div>
    </nav>

    <article ref="articleRef" class="reading-body">
      <div class="reading-note">
        <div class="reading-note__icon"><BookOpen :size="18" /></div>
        <div>
          <p class="reading-note__title">{{ tComputed("meditation.read_slowly_title") }}</p>
          <p>
            {{ tComputed("meditation.read_slowly_text") }}
          </p>
        </div>
        <button type="button" class="btn btn--sm btn--outline reading-note__btn" @click="listen">
          <Headphones :size="14" />
          {{ isFullSpeech ? (playing ? t("common.pause") : t("common.continue")) : t("today.listen") }}
        </button>
      </div>

      <section
        v-if="entry.source"
        class="source-banner card"
        aria-labelledby="meditation-source-title"
      >
        <span class="source-banner__icon"><BookOpen :size="18" /></span>
        <div class="source-banner__body">
          <p class="eyebrow">{{ tComputed("source.eyebrow") }}</p>
          <strong id="meditation-source-title">
            {{ t("source.attribution") }} {{ entry.source.name }}
          </strong>
          <span>{{ entry.source.label }}</span>
          <p>{{ tComputed("source.daily_note") }}</p>
        </div>
        <a
          :href="entry.source.url"
          target="_blank"
          rel="noopener noreferrer"
          class="source-banner__link"
        >
          {{ tComputed("source.open") }}
          <ExternalLink :size="13" />
        </a>
      </section>

      <SectionBlock
        v-for="section in entry.sections"
        :key="section.slug"
        :section="section"
        :entry="entry"
        :gospel-ref="entry.gospelRef"
      />

      <section class="completion-card card" aria-labelledby="completion-title">
        <div class="completion-card__icon" :class="{ 'is-complete': completed }">
          <Check v-if="completed" :size="22" />
          <Headphones v-else-if="listenDone" :size="21" />
          <BookOpen v-else :size="21" />
        </div>
        <p class="eyebrow">
          {{ completed ? tComputed("meditation.completed_eyebrow") : tComputed("meditation.ending_eyebrow") }}
        </p>
        <h2 id="completion-title" class="display completion-card__title">
          {{ completed ? tComputed("meditation.completed_title") : tComputed("meditation.ending_title") }}
        </h2>
        <p class="completion-card__text">
          <template v-if="completed">
            {{ tComputed("meditation.already_text") }}
          </template>
          <template v-else>
            {{ tComputed("meditation.ending_text") }}
          </template>
        </p>

        <div class="completion-card__status">
          <span :class="{ 'is-done': readDone }">
            <BookOpen :size="13" /> {{ tComputed("common.reading") }}
            <Check v-if="readDone" :size="12" />
          </span>
          <span :class="{ 'is-done': listenDone }">
            <Headphones :size="13" /> {{ tComputed("common.listening") }}
            <Check v-if="listenDone" :size="12" />
          </span>
        </div>

        <div class="completion-card__actions">
          <button
            v-if="!readDone"
            type="button"
            class="btn btn--primary"
            @click="complete('read')"
          >
            <Check :size="16" /> {{ tComputed("meditation.complete_read") }}
          </button>
          <button
            v-if="!listenDone"
            type="button"
            class="btn"
            :class="readDone ? 'btn--primary' : 'btn--outline'"
            @click="complete('listen')"
          >
            <Headphones :size="16" /> {{ tComputed("meditation.listen_complete") }}
          </button>
          <template v-if="readDone && listenDone">
            <button type="button" class="btn btn--primary" @click="scrollToTop">
              <BookOpen :size="16" /> {{ tComputed("meditation.reread_short") }}
            </button>
            <button type="button" class="btn btn--outline" @click="listen">
              <Headphones :size="16" /> {{ tComputed("meditation.listen_again") }}
            </button>
          </template>
        </div>

        <div class="completion-card__nav">
          <RouterLink to="/" class="btn btn--outline">
            <Home :size="16" /> {{ tComputed("meditation.back_home") }}
          </RouterLink>
          <RouterLink to="/progresso" class="btn btn--outline">
            <Trophy :size="16" /> {{ tComputed("meditation.see_progress") }}
          </RouterLink>
        </div>

        <button v-if="completed" type="button" class="completion-card__undo" @click="undoCompletion">
          {{ tComputed("meditation.unmark") }}
        </button>
      </section>

      <section class="journal-card card" aria-labelledby="journal-title">
        <div class="journal-card__head">
          <span class="journal-card__icon"><PenLine :size="19" /></span>
          <div>
            <p class="eyebrow">{{ tComputed("journal.eyebrow") }}</p>
            <h2 id="journal-title" class="display journal-card__title">
              {{ tComputed("journal.title") }}
            </h2>
          </div>
        </div>

        <p class="journal-card__hint">{{ tComputed("journal.hint") }}</p>

        <label class="journal-field">
          <span class="journal-field__label">{{ tComputed("journal.word_label") }}</span>
          <input
            v-model="journalWord"
            class="input journal-word"
            type="text"
            maxlength="180"
            :placeholder="t('journal.word_placeholder')"
            @input="scheduleJournalSave"
          />
          <span class="journal-field__hint">{{ tComputed("journal.word_hint") }}</span>
        </label>

        <label class="journal-field">
          <span class="journal-field__label">{{ tComputed("journal.note_label") }}</span>
          <textarea
            v-model="journalText"
            class="journal-textarea"
            rows="5"
            maxlength="4000"
            :placeholder="t('journal.placeholder')"
            @input="scheduleJournalSave"
          />
        </label>

        <div class="journal-card__foot">
          <span class="journal-card__status">
            <template v-if="journalSavedAt">
              {{ t("journal.saved_at") }} {{ journalTime }}
            </template>
            <template v-else>{{ t("journal.autosave") }}</template>
          </span>
          <div class="journal-card__actions">
            <template v-if="confirmJournalDelete">
              <button type="button" class="btn btn--sm btn--outline" @click="confirmJournalDelete = false">
                {{ t("common.cancel") }}
              </button>
              <button type="button" class="btn btn--sm btn--danger" @click="removeJournal">
                {{ t("common.delete") }}
              </button>
            </template>
            <template v-else>
              <button
                v-if="journalExisting"
                type="button"
                class="icon-btn icon-btn--ghost"
                :aria-label="t('journal.delete')"
                @click="confirmJournalDelete = true"
              >
                <Trash2 :size="17" />
              </button>
              <button type="button" class="btn btn--sm btn--primary" @click="saveJournalNow">
                <PenLine :size="14" /> {{ t("journal.save") }}
              </button>
            </template>
          </div>
        </div>

        <RouterLink to="/caderno" class="text-link journal-card__link">
          {{ tComputed("journal.open_notebook") }} <ChevronRight :size="14" />
        </RouterLink>
      </section>

      <RouterLink
        v-if="nextAvailable"
        :to="{ name: 'meditation', params: { id: nextAvailable.id } }"
        class="next-reading card"
      >
        <span class="next-reading__icon"><ChevronRight :size="18" /></span>
        <span class="next-reading__body">
          <span class="eyebrow">{{ tComputed("meditation.next") }}</span>
          <strong>{{ nextAvailable.title }}</strong>
          <span>{{ nextAvailable.weekday }}, {{ formatShortDate(nextAvailable.date) }}</span>
        </span>
        <ProgressRing :progress="0" :size="40" :stroke="3" :label="t('meditation.next')">
          <ChevronRight :size="15" />
        </ProgressRing>
      </RouterLink>

      <footer class="reading-footer">
        <LogoMark :size="30" muted />
        <p v-if="entry.source">
          {{ tComputed("meditation.footer_daily") }}
          <a
            :href="entry.source.url"
            target="_blank"
            rel="noopener noreferrer"
            class="reading-footer__link"
          >
            {{ entry.source.name }}
            <ExternalLink :size="11" />
          </a>
        </p>
        <p v-else>
          {{ tComputed("meditation.footer") }}
        </p>
      </footer>
    </article>

    <AudioPlayer :entry="entry" />

    <CelebrationModal
      :show="showCelebration"
      :entry="entry"
      :mode="celebrationMode"
      :new-badges="newBadges"
      :streak="celebrationStreak"
      :completed-count="celebrationCompleted"
      :next-entry="nextAvailable"
      @close="closeCelebration"
      @next="goToNext"
      @progress="goToProgress"
    />
  </main>
</template>

<style scoped>
.not-found {
  min-height: 100dvh;
  padding-top: max(18px, env(safe-area-inset-top));
}

.locked-page {
  min-height: 100dvh;
  padding: 0 20px 40px;
}

.locked-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: max(14px, env(safe-area-inset-top)) 0 12px;
}

.locked-top__label {
  color: var(--muted);
  font-size: 0.66rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.locked-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 8px;
  text-align: center;
}

.locked-art {
  position: relative;
  width: 100%;
  max-width: 320px;
  aspect-ratio: 4 / 3;
  margin-bottom: 20px;
  overflow: hidden;
  border-radius: 24px;
  background: var(--surface-2);
}

.locked-art img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: saturate(0.7);
}

.locked-art__veil {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(5, 12, 26, 0.1), rgba(5, 12, 26, 0.7));
}

.locked-art__icon {
  position: absolute;
  top: 50%;
  left: 50%;
  display: grid;
  width: 66px;
  height: 66px;
  place-items: center;
  border: 1px solid rgba(247, 241, 229, 0.25);
  border-radius: 50%;
  background: rgba(5, 12, 26, 0.55);
  color: #f0d9a4;
  transform: translate(-50%, -50%);
  backdrop-filter: blur(8px);
}

.locked-title {
  max-width: 16ch;
  margin-top: 6px;
  font-size: clamp(2rem, 9vw, 2.7rem);
  line-height: 1;
}

.locked-text {
  max-width: 30ch;
  margin-top: 12px;
  color: var(--muted);
  font-family: var(--font-body);
  font-size: 0.88rem;
  line-height: 1.65;
}

.locked-actions {
  display: flex;
  width: 100%;
  max-width: 320px;
  flex-direction: column;
  gap: 8px;
  margin-top: 22px;
}

.locked-note {
  max-width: 30ch;
  margin-top: 14px;
  color: var(--muted);
  font-size: 0.62rem;
  line-height: 1.5;
}

.reading-page {
  padding-bottom: 140px;
}

.reading-top {
  position: fixed;
  z-index: 30;
  top: 0;
  left: 50%;
  width: min(100%, 560px);
  transform: translateX(-50%);
  background: linear-gradient(180deg, rgba(5, 12, 26, 0.55), transparent);
  transition:
    background 220ms ease,
    border-color 220ms ease,
    backdrop-filter 220ms ease;
}

.reading-top.is-solid {
  border-bottom: 1px solid var(--line);
  background: color-mix(in srgb, var(--surface) 92%, transparent);
  backdrop-filter: blur(18px);
}

.reading-top__bar {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: max(8px, env(safe-area-inset-top)) 8px 6px;
}

.reading-top__title {
  min-width: 0;
  flex: 1;
  overflow: hidden;
  color: #f7f1e5;
  font-family: var(--font-display);
  font-size: 1rem;
  font-weight: 600;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
  opacity: 0;
  transition: opacity 180ms ease;
}

.reading-top.is-solid .reading-top__title {
  color: var(--text);
  opacity: 1;
}

.reading-top__actions {
  display: flex;
  align-items: center;
  gap: 2px;
}

.reading-top .icon-btn--ghost {
  color: #f7f1e5;
}

.reading-top.is-solid .icon-btn--ghost {
  color: var(--text);
}

.reading-top .icon-btn.is-active {
  color: var(--gold-bright);
}

.reading-top.is-solid .icon-btn.is-active {
  color: var(--gold);
}

.reading-top__progress {
  display: block;
  height: 2px;
  background: linear-gradient(90deg, var(--gold-bright), var(--gold));
  transition: width 120ms linear;
}

.reading-hero {
  position: relative;
  height: min(64vh, 440px);
  min-height: 340px;
  overflow: hidden;
  background: var(--surface-2);
}

.reading-hero__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 26%;
}

.reading-hero__veil {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, rgba(5, 12, 26, 0.34) 0%, transparent 32%, rgba(5, 12, 26, 0.72) 100%),
    linear-gradient(90deg, rgba(5, 12, 26, 0.25), transparent 60%);
}

.reading-hero__content {
  position: absolute;
  right: 20px;
  bottom: 24px;
  left: 20px;
  color: #fff8e8;
}

.reading-hero__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 10px;
}

.reading-hero__title {
  max-width: 18ch;
  font-size: clamp(2rem, 9vw, 3rem);
  line-height: 0.98;
  text-wrap: balance;
}

.reading-hero__title.is-long {
  max-width: 24ch;
  font-size: clamp(1.45rem, 6.2vw, 2.1rem);
  line-height: 1.06;
}

.reading-hero__gospel {
  margin-top: 7px;
  color: rgba(255, 248, 232, 0.72);
  font-family: var(--font-body);
  font-size: 0.78rem;
  font-style: italic;
}

.reading-hero__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 12px;
  color: rgba(255, 248, 232, 0.66);
  font-size: 0.62rem;
  font-weight: 700;
}

.reading-hero__meta span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.reading-hero__listen {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  max-width: 100%;
  margin-top: 16px;
  padding: 11px 18px 11px 15px;
  border: 1px solid rgba(240, 217, 164, 0.5);
  border-radius: 999px;
  background: rgba(12, 20, 38, 0.45);
  color: #f7f1e5;
  font-family: var(--font-ui);
  font-size: 0.78rem;
  font-weight: 800;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.reading-hero__listen-label {
  color: #f0d9a4;
}

.reading-hero__listen-hint {
  padding-left: 9px;
  border-left: 1px solid rgba(240, 217, 164, 0.28);
  color: rgba(255, 248, 232, 0.55);
  font-size: 0.6rem;
  font-weight: 600;
}

.section-nav {
  position: sticky;
  z-index: 25;
  top: 0;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 7px 10px;
  border-bottom: 1px solid var(--line);
  background: color-mix(in srgb, var(--surface) 92%, transparent);
  backdrop-filter: blur(16px);
}

.section-chips {
  display: flex;
  min-width: 0;
  flex: 1;
  gap: 5px;
  overflow-x: auto;
  scrollbar-width: none;
  scroll-snap-type: x proximity;
}

.section-chips::-webkit-scrollbar {
  display: none;
}

.section-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 31px;
  padding: 0 9px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
  color: var(--muted);
  font-size: 0.6rem;
  font-weight: 800;
  white-space: nowrap;
  scroll-snap-align: start;
}

.section-chip span {
  display: grid;
  width: 16px;
  height: 16px;
  place-items: center;
  border-radius: 50%;
  background: var(--surface-2);
  color: var(--muted);
  font-family: var(--font-display);
  font-size: 0.65rem;
}

.section-chip.is-active {
  border-color: transparent;
  background: var(--gold);
  color: #1b160d;
}

.section-chip.is-active span {
  background: rgba(27, 22, 13, 0.16);
  color: #1b160d;
}

.reading-controls {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 2px;
  padding-left: 5px;
  border-left: 1px solid var(--line);
}

.reading-control {
  display: grid;
  width: 29px;
  height: 29px;
  place-items: center;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--muted);
}

.reading-control:hover {
  background: var(--surface-2);
  color: var(--text);
}

.reading-control.is-active {
  background: var(--gold-soft);
  color: var(--gold);
}

.reading-body {
  padding: 16px 20px 20px;
}

.reading-note {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 13px;
  border: 1px solid var(--line);
  border-radius: 18px;
  background: var(--surface);
}

.reading-note__icon {
  display: grid;
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
  place-items: center;
  border-radius: 11px;
  background: var(--gold-soft);
  color: var(--gold);
}

.reading-note > div:nth-child(2) {
  min-width: 0;
  flex: 1;
}

.reading-note__title {
  font-size: 0.74rem;
  font-weight: 800;
}

.reading-note p:last-child {
  margin-top: 2px;
  color: var(--muted);
  font-size: 0.66rem;
  line-height: 1.45;
}

.reading-note__btn {
  flex: 0 0 auto;
  align-self: center;
}

.completion-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 28px;
  padding: 24px 18px 18px;
  text-align: center;
  background:
    radial-gradient(120% 90% at 50% 0%, var(--gold-soft), transparent 60%),
    var(--surface);
}

.completion-card__icon {
  display: grid;
  width: 54px;
  height: 54px;
  margin-bottom: 10px;
  place-items: center;
  border: 1px solid rgba(201, 164, 92, 0.3);
  border-radius: 50%;
  background: var(--gold-soft);
  color: var(--gold);
}

.completion-card__icon.is-complete {
  border-color: transparent;
  background: linear-gradient(135deg, var(--gold-bright), var(--gold));
  color: #1b160d;
}

.completion-card__title {
  margin-top: 3px;
  font-size: 1.75rem;
  line-height: 1.02;
}

.completion-card__text {
  max-width: 30ch;
  margin-top: 8px;
  color: var(--muted);
  font-family: var(--font-body);
  font-size: 0.8rem;
  line-height: 1.6;
}

.completion-card__status {
  display: flex;
  gap: 7px;
  margin-top: 13px;
}

.completion-card__status span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 9px;
  border: 1px solid var(--line);
  border-radius: 999px;
  color: var(--muted);
  font-size: 0.6rem;
  font-weight: 700;
}

.completion-card__status span.is-done {
  border-color: rgba(94, 117, 100, 0.3);
  background: rgba(94, 117, 100, 0.1);
  color: var(--sage);
}

.completion-card__actions {
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 7px;
  margin-top: 16px;
}

.completion-card__nav {
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 7px;
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid var(--line);
}

.completion-card__undo {
  margin-top: 12px;
  padding: 4px;
  border: 0;
  background: transparent;
  color: var(--muted);
  font-size: 0.62rem;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.journal-card {
  margin-top: 14px;
  padding: 20px 17px 16px;
  background:
    radial-gradient(110% 80% at 100% 0%, var(--gold-soft), transparent 55%),
    var(--surface);
}

.journal-card__head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.journal-card__icon {
  display: grid;
  width: 44px;
  height: 44px;
  flex: 0 0 44px;
  place-items: center;
  border: 1px solid rgba(201, 164, 92, 0.3);
  border-radius: 14px;
  background: var(--gold-soft);
  color: var(--gold);
}

.journal-card__title {
  margin-top: 2px;
  font-size: 1.55rem;
  line-height: 1.05;
}

.journal-card__hint {
  margin-top: 11px;
  color: var(--muted);
  font-family: var(--font-body);
  font-size: 0.82rem;
  line-height: 1.65;
}

.journal-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 16px;
}

.journal-field__label {
  color: var(--muted);
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.journal-textarea {
  width: 100%;
  min-height: 132px;
  padding: 14px;
  resize: vertical;
  border: 1px solid var(--line-strong);
  border-radius: 15px;
  background: var(--surface-2);
  color: var(--text);
  font-family: var(--font-body);
  font-size: 0.95rem;
  line-height: 1.7;
  outline: none;
  transition:
    border-color 160ms ease,
    box-shadow 160ms ease;
}

.journal-textarea:focus,
.journal-word:focus {
  border-color: var(--gold);
  box-shadow: 0 0 0 3px var(--gold-soft);
}

.journal-word {
  background: var(--surface-2);
}

.journal-field__hint {
  color: var(--muted);
  font-size: 0.66rem;
  line-height: 1.5;
}

.journal-card__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 14px;
  flex-wrap: wrap;
}

.journal-card__status {
  color: var(--muted);
  font-size: 0.65rem;
  font-weight: 600;
}

.journal-card__actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.journal-card__link {
  margin-top: 14px;
}

.next-reading {
  display: flex;
  align-items: center;
  gap: 11px;
  margin-top: 14px;
  padding: 14px;
  color: var(--text);
}

.next-reading__icon {
  display: grid;
  width: 38px;
  height: 38px;
  flex: 0 0 38px;
  place-items: center;
  border-radius: 50%;
  background: var(--gold-soft);
  color: var(--gold);
}

.next-reading__body {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 1px;
}

.next-reading__body strong {
  overflow: hidden;
  font-family: var(--font-display);
  font-size: 1.1rem;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.next-reading__body > span:last-child {
  color: var(--muted);
  font-size: 0.62rem;
}

.reading-footer {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  margin-top: 28px;
  padding: 0 2px;
  color: var(--muted);
}

.reading-footer p {
  font-size: 0.62rem;
  line-height: 1.5;
}

.reading-footer strong {
  color: var(--text-soft);
}

.reading-footer__link {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  color: var(--gold);
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.source-banner {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 11px;
  margin-top: 14px;
  padding: 14px;
}

.source-banner__icon {
  display: grid;
  width: 38px;
  height: 38px;
  flex: 0 0 38px;
  place-items: center;
  border-radius: 12px;
  background: var(--gold-soft);
  color: var(--gold);
}

.source-banner__body {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 2px;
}

.source-banner__body strong {
  font-size: 0.82rem;
  font-weight: 800;
}

.source-banner__body > span {
  color: var(--gold);
  font-size: 0.66rem;
  font-weight: 700;
}

.source-banner__body p:last-child {
  margin-top: 4px;
  color: var(--muted);
  font-size: 0.64rem;
  line-height: 1.5;
}

.source-banner__link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  align-self: center;
  color: var(--gold);
  font-size: 0.66rem;
  font-weight: 800;
  white-space: nowrap;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.is-focus .reading-hero,
.is-focus .reading-note {
  display: none;
}

.is-focus .section-nav {
  top: 0;
}

.is-focus .reading-body {
  padding-top: 12px;
}

@media (min-width: 600px) {
  .completion-card__actions,
  .completion-card__nav {
    flex-direction: row;
    justify-content: center;
  }
  .completion-card__actions .btn,
  .completion-card__nav .btn {
    min-width: 170px;
  }
}
</style>
