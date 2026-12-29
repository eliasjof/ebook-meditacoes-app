<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Clock,
  Flame,
  Gauge,
  Headphones,
  Moon,
  PenLine,
  Sparkles,
  Sun
} from "lucide-vue-next";
import LogoMark from "../components/LogoMark.vue";
import ProgressRing from "../components/ProgressRing.vue";
import AdventWreath from "../components/AdventWreath.vue";
import MeditationRow from "../components/MeditationRow.vue";
import {
  completedCount,
  completionPercent,
  daysUntil,
  displayName,
  featuredEntry,
  isToday,
  isUnlocked,
  resolvedTheme,
  seasonIsOver,
  state,
  streak,
  todayEntries,
  todayWord,
  totalMeditations,
  totalMinutes,
  updateSettings
} from "../composables/useAppState";
import { getWeek, getMeditations } from "../data";
import { formatShortDate, greeting } from "../utils/date";
import { showToast } from "../composables/useToast";
import { useI18n } from "../composables/useI18n";
import type { Meditation } from "../types";

const router = useRouter();
const { tComputed, t } = useI18n();

const entry = computed(() => featuredEntry.value);
const week = computed(() =>
  entry.value ? getWeek(entry.value.week) : getWeek(1)
);
const completed = computed(() =>
  Boolean(entry.value && state.progress[entry.value.id])
);
const unlocked = computed(() =>
  entry.value ? isUnlocked(entry.value) : false
);
const wait = computed(() => (entry.value ? daysUntil(entry.value) : 0));
const today = computed(() => (entry.value ? isToday(entry.value) : false));
const secondaryToday = computed(() => todayEntries.value.slice(1));
const isDark = computed(() => resolvedTheme.value === "dark");

const featuredIndex = computed(() =>
  entry.value
    ? getMeditations().findIndex((item) => item.id === entry.value?.id)
    : -1
);

const entryContext = computed(() => {
  if (!entry.value) return "";
  return entry.value.source
    ? entry.value.source.label
    : `${t("journey.week")} ${entry.value.week}`;
});

const upcoming = computed(() => {
  if (!entry.value) return [];
  const allMeditations = getMeditations();
  const next = allMeditations.slice(featuredIndex.value + 1, featuredIndex.value + 4);
  if (next.length) return next;
  return allMeditations.slice(-3);
});

const ctaLabel = computed(() => {
  if (!unlocked.value) {
    return wait.value === 1 ? tComputed("common.tomorrow").value : `${tComputed("common.in").value} ${wait.value} ${tComputed("common.days").value}`;
  }
  return completed.value ? tComputed("meditation.reread").value : tComputed("meditation.start").value;
});

const wordTarget = computed(() => ({
  name: "meditation",
  params: { id: todayWord.value?.meditationId ?? entry.value?.id ?? "" }
}));

function toggleTheme() {
  updateSettings({ theme: isDark.value ? "light" : "dark" });
}

function toggleFreeMode() {
  updateSettings({ freeMode: !state.settings.freeMode });
  if (state.settings.freeMode) {
    showToast(tComputed("profile.free_mode_active").value, "success");
  }
}

function openFeatured() {
  if (!entry.value) return;
  if (!unlocked.value) {
    showToast(
      wait.value === 1
        ? tComputed("common.opens_tomorrow").value
        : `${tComputed("common.opens_in").value} ${wait.value} ${tComputed("common.days").value}.`
    );
    return;
  }
  router.push({ name: "meditation", params: { id: entry.value.id } });
}

function openEntry(item: Meditation) {
  if (!isUnlocked(item)) {
    const days = daysUntil(item);
    showToast(
      days === 1 ? tComputed("common.opens_tomorrow").value : `${tComputed("common.opens_in").value} ${days} ${tComputed("common.days").value}.`
    );
    return;
  }
  router.push({ name: "meditation", params: { id: item.id } });
}
</script>

<template>
  <main class="page home">
    <header class="home-header">
      <div class="brand">
        <LogoMark :size="42" />
        <div class="brand__text">
          <span class="brand__name">CMV Meditações</span>
          <span class="brand__tag">{{ tComputed("home.brand_tag") }}</span>
        </div>
      </div>
      <button
        type="button"
        class="icon-btn"
        :aria-label="isDark ? tComputed('common.theme_light').value : tComputed('common.theme_dark').value"
        @click="toggleTheme"
      >
        <Sun v-if="isDark" :size="19" />
        <Moon v-else :size="19" />
      </button>
    </header>

    <section class="greeting">
      <p class="eyebrow">{{ tComputed("home.advent_year") }}</p>
      <h1 class="display greeting__title">
        {{ greeting() }},<br />
        <em>{{ displayName }}.</em>
      </h1>
      <p class="greeting__sub">
        {{ tComputed("home.greeting_sub") }}
      </p>
    </section>

    <template v-if="entry">
      <AdventWreath v-if="!seasonIsOver" class="mt-24" />

      <section v-if="todayWord?.text" class="word-card card mt-24" aria-labelledby="word-title">
      <header class="word-card__head">
        <span class="word-card__icon"><PenLine :size="17" /></span>
        <div>
          <p class="eyebrow">{{ tComputed("home.word_eyebrow") }}</p>
          <h2 id="word-title" class="word-card__title">
            {{ tComputed("home.word_title") }}
          </h2>
        </div>
      </header>
      <blockquote class="word-card__text">{{ todayWord.text }}</blockquote>
      <footer class="word-card__foot">
        <RouterLink :to="wordTarget" class="text-link">
          {{ tComputed("meditation.read_meditation") }}
          <ChevronRight :size="14" />
        </RouterLink>
        <RouterLink to="/caderno" class="text-link word-card__notebook">
          <BookOpen :size="13" />
          {{ tComputed("home.open_notebook") }}
        </RouterLink>
      </footer>
    </section>

    <section class="today-card card" aria-labelledby="today-title">
      <div class="today-card__media">
        <img
          :src="`/images/${week.artwork}`"
          :alt="`${week.artworkTitle}, ${week.artist}`"
          class="today-card__image"
        />
        <div class="today-card__shade" aria-hidden="true" />
        <div class="today-card__top">
          <span class="chip chip--glass">
            <Sparkles :size="12" />
            {{ today ? tComputed("nav.today") : tComputed("today.featured") }}
          </span>
          <span class="chip chip--glass">
            <Clock :size="12" />
            {{ entry.minutes }} min
          </span>
        </div>
        <div class="today-card__content">
          <p class="today-card__date">
            {{ entry.weekday }}, {{ formatShortDate(entry.date) }} · {{ entryContext }}
          </p>
          <h2 id="today-title" class="display today-card__title">
            {{ entry.title }}
          </h2>
          <p class="today-card__gospel">{{ entry.gospelRef }}</p>
          <p v-if="entry.source" class="today-card__source">
            {{ t("source.attribution") }} {{ entry.source.name }}
          </p>
        </div>
      </div>

      <div class="today-card__foot">
        <div class="today-card__progress">
          <ProgressRing
            :progress="completed ? 1 : completionPercent / 100"
            :size="56"
            :stroke="4"
            :label="tComputed('journey.progress_path')"
          >
            <Check v-if="completed" :size="21" />
            <strong v-else>{{ completedCount }}<small>/{{ totalMeditations }}</small></strong>
          </ProgressRing>
          <div class="today-card__progress-text">
            <strong>{{ completed ? tComputed("meditation.completed") : tComputed("journey.journey") }}</strong>
            <span v-if="completed">
              {{ tComputed("meditation.already_prayed") }}
            </span>
            <span v-else>
              {{ completedCount }} {{ t("common.out_of") }} {{ totalMeditations }} {{ t("profile.meetings") }} · {{ completionPercent }}%
            </span>
          </div>
        </div>
        <button
          type="button"
          class="btn btn--primary today-card__cta"
          :class="{ 'is-locked': !unlocked }"
          @click="openFeatured"
        >
          {{ ctaLabel }}
          <ArrowRight :size="17" />
        </button>
      </div>
    </section>

    <div v-if="secondaryToday.length" class="secondary-today">
      <button
        v-for="item in secondaryToday"
        :key="item.id"
        type="button"
        class="secondary-today__item card"
        @click="openEntry(item)"
      >
        <span class="secondary-today__icon"><BookOpen :size="17" /></span>
        <span class="secondary-today__body">
          <span class="eyebrow">{{ tComputed("today.also_today") }}</span>
          <strong>{{ item.title }}</strong>
          <span>{{ item.gospelRef }} · {{ item.minutes }} min</span>
        </span>
        <ChevronRight :size="18" />
      </button>
    </div>

    <section class="stats" :aria-label="tComputed('journey.summary').value">
      <div class="stat card">
        <span class="stat__icon stat__icon--gold"><BookOpen :size="17" /></span>
        <strong>{{ completedCount }}<small>/{{ totalMeditations }}</small></strong>
        <span>{{ tComputed("profile.meetings") }}</span>
      </div>
      <div class="stat card">
        <span class="stat__icon stat__icon--rose"><Flame :size="17" /></span>
        <strong>{{ streak }}<small> {{ tComputed("profile.days_streak") }}</small></strong>
        <span>{{ tComputed("profile.days_streak") }}</span>
      </div>
      <div class="stat card">
        <span class="stat__icon stat__icon--sage"><Clock :size="17" /></span>
        <strong>{{ totalMinutes }}<small> min</small></strong>
        <span>{{ tComputed("progress.total_minutes") }}</span>
      </div>
    </section>

    <section class="next-section mt-24">
      <div class="section-head">
        <div>
          <p class="eyebrow">{{ tComputed("common.continue") }}</p>
          <h2 class="section-title">{{ tComputed("journey.next_meetings") }}</h2>
        </div>
        <RouterLink to="/caminho" class="text-link">
          {{ tComputed("common.see_all") }} <ChevronRight :size="14" />
        </RouterLink>
      </div>
      <div class="next-list card">
        <MeditationRow
          v-for="item in upcoming"
          :key="item.id"
          :entry="item"
          show-week
        />
      </div>
    </section>

    <section class="quote-card card mt-24">
      <span class="quote-card__mark" aria-hidden="true">“</span>
      <p class="quote-card__eyebrow">{{ tComputed("meditation.for_heart") }}</p>
      <blockquote class="quote-card__text">
        {{ entry.excerpt }}
      </blockquote>
      <div class="quote-card__foot">
        <span class="quote-card__source">{{ entry.gospelRef }}</span>
        <button type="button" class="text-link" @click="openFeatured">
          {{ tComputed("meditation.read_meditation") }} <ArrowRight :size="14" />
        </button>
      </div>
    </section>

    <RouterLink to="/guia" class="guide-card card mt-24">
      <span class="guide-card__icon"><Headphones :size="20" /></span>
      <span class="guide-card__body">
        <span class="eyebrow">{{ tComputed("guide.new_here") }}</span>
        <strong>{{ tComputed("guide.ignatian_method") }}</strong>
        <span>{{ tComputed("guide.ten_steps") }}</span>
      </span>
      <ChevronRight :size="19" />
    </RouterLink>
    </template>

    <section class="free-mode-card card mt-24" aria-labelledby="free-mode-title">
      <button type="button" class="free-mode-card__row" @click="toggleFreeMode">
        <span class="free-mode-card__icon"><Gauge :size="19" /></span>
        <span class="free-mode-card__body">
          <strong id="free-mode-title">{{ tComputed("profile.free_mode") }}</strong>
          <span>
            {{
              state.settings.freeMode
                ? tComputed("profile.free_mode_on")
                : tComputed("profile.free_mode_off")
            }}
          </span>
        </span>
        <span
          class="switch"
          :class="{ 'is-on': state.settings.freeMode }"
          aria-hidden="true"
        />
      </button>
    </section>

    <footer class="home-footer">
      <LogoMark :size="28" muted />
      <p>
        {{ tComputed("home.footer") }}
      </p>
    </footer>
  </main>
</template>

<style scoped>
.home {
  padding-top: 18px;
}

.home-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.brand__text {
  display: flex;
  flex-direction: column;
  line-height: 1.05;
}

.brand__name {
  font-family: var(--font-display);
  font-size: 1.18rem;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.brand__tag {
  margin-top: 3px;
  color: var(--muted);
  font-size: 0.56rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.greeting {
  margin: 30px 0 22px;
}

.greeting__title {
  margin-top: 8px;
  font-size: clamp(2.3rem, 10vw, 3.15rem);
  line-height: 0.98;
}

.greeting__title em {
  color: var(--gold);
  font-style: italic;
}

.greeting__sub {
  max-width: 34ch;
  margin-top: 14px;
  color: var(--muted);
  font-family: var(--font-body);
  font-size: 0.93rem;
  line-height: 1.65;
}

.word-card {
  margin-bottom: 16px;
  padding: 17px 16px 14px;
  background:
    radial-gradient(110% 85% at 0% 0%, var(--gold-soft), transparent 60%),
    var(--surface);
}

.word-card__head {
  display: flex;
  align-items: center;
  gap: 11px;
}

.word-card__icon {
  display: grid;
  width: 38px;
  height: 38px;
  flex: 0 0 38px;
  place-items: center;
  border: 1px solid rgba(201, 164, 92, 0.3);
  border-radius: 50%;
  background: var(--gold-soft);
  color: var(--gold);
}

.word-card__title {
  margin-top: 2px;
  font-family: var(--font-display);
  font-size: 1.18rem;
  font-weight: 600;
  line-height: 1.1;
}

.word-card__text {
  margin-top: 12px;
  padding-left: 12px;
  border-left: 2px solid var(--gold);
  font-family: var(--font-body);
  font-size: 1.05rem;
  font-style: italic;
  line-height: 1.55;
}

.word-card__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 12px;
}

.word-card__notebook {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.today-card {
  overflow: hidden;
  padding: 0;
}

.today-card__media {
  position: relative;
  aspect-ratio: 16 / 11;
  overflow: hidden;
  background: var(--surface-2);
}

.today-card__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 28%;
  transition: transform 800ms ease;
}

.today-card:hover .today-card__image {
  transform: scale(1.025);
}

.today-card__shade {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, rgba(5, 12, 26, 0.05) 0%, rgba(5, 12, 26, 0.12) 38%, rgba(5, 12, 26, 0.9) 100%),
    linear-gradient(90deg, rgba(5, 12, 26, 0.32), transparent 60%);
}

.today-card__top {
  position: absolute;
  top: 14px;
  right: 14px;
  left: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.chip--glass {
  border-color: rgba(255, 255, 255, 0.18);
  background: rgba(8, 16, 32, 0.42);
  color: #fff8e8;
  backdrop-filter: blur(10px);
}

.today-card__content {
  position: absolute;
  right: 20px;
  bottom: 18px;
  left: 20px;
  color: #fff8e8;
}

.today-card__date {
  color: rgba(255, 248, 232, 0.72);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.today-card__title {
  max-width: 16ch;
  margin-top: 6px;
  font-size: clamp(1.75rem, 7.4vw, 2.35rem);
  line-height: 1.02;
  text-wrap: balance;
}

.today-card__gospel {
  margin-top: 8px;
  color: rgba(255, 248, 232, 0.78);
  font-family: var(--font-body);
  font-size: 0.8rem;
  font-style: italic;
}

.today-card__source {
  margin-top: 6px;
  color: rgba(240, 217, 164, 0.82);
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.today-card__foot {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px 18px 18px;
}

.today-card__progress {
  display: flex;
  align-items: center;
  gap: 12px;
}

.today-card__progress-text {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}

.today-card__progress-text strong {
  font-size: 0.84rem;
  font-weight: 800;
}

.today-card__progress-text span {
  color: var(--muted);
  font-size: 0.72rem;
  line-height: 1.4;
}

.today-card__cta {
  width: 100%;
}

.today-card__cta.is-locked {
  background: var(--surface-2);
  color: var(--muted);
  box-shadow: none;
}

.secondary-today {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 12px;
}

.secondary-today__item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 13px 14px;
  text-align: left;
}

.secondary-today__icon {
  display: grid;
  width: 38px;
  height: 38px;
  flex: 0 0 38px;
  place-items: center;
  border-radius: 50%;
  background: var(--gold-soft);
  color: var(--gold);
}

.secondary-today__body {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 1px;
}

.secondary-today__body strong {
  overflow: hidden;
  font-family: var(--font-display);
  font-size: 1.05rem;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.secondary-today__body > span:last-child {
  color: var(--muted);
  font-size: 0.68rem;
}

.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 9px;
  margin-top: 12px;
}

.stat {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  padding: 12px 11px;
  border-radius: 18px;
}

.stat__icon {
  display: grid;
  width: 30px;
  height: 30px;
  margin-bottom: 4px;
  place-items: center;
  border-radius: 10px;
}

.stat__icon--gold {
  background: var(--gold-soft);
  color: var(--gold);
}

.stat__icon--rose {
  background: rgba(138, 61, 76, 0.1);
  color: var(--rose);
}

.stat__icon--sage {
  background: rgba(94, 117, 100, 0.12);
  color: var(--sage);
}

.stat strong {
  font-family: var(--font-display);
  font-size: 1.35rem;
  font-weight: 600;
  line-height: 1;
  font-variant-numeric: lining-nums tabular-nums;
}

.stat strong small {
  color: var(--muted);
  font-family: var(--font-ui);
  font-size: 0.58rem;
  font-weight: 700;
}

.stat > span:last-child {
  color: var(--muted);
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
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

.text-link {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  border: 0;
  background: transparent;
  color: var(--gold);
  font-size: 0.72rem;
  font-weight: 800;
  white-space: nowrap;
}

.next-list {
  padding: 4px;
}

.next-list :deep(.list-row + .list-row) {
  border-top: 1px solid var(--line);
  border-radius: 0;
}

.quote-card {
  position: relative;
  padding: 24px 20px 18px;
  overflow: hidden;
  background:
    linear-gradient(135deg, var(--surface) 0%, var(--surface) 62%, var(--gold-soft) 140%);
}

.quote-card__mark {
  position: absolute;
  top: -14px;
  right: 14px;
  color: var(--gold);
  font-family: var(--font-display);
  font-size: 7rem;
  line-height: 1;
  opacity: 0.14;
  pointer-events: none;
}

.quote-card__eyebrow {
  color: var(--gold);
  font-size: 0.64rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.quote-card__text {
  max-width: 30ch;
  margin-top: 10px;
  font-family: var(--font-body);
  font-size: 1.02rem;
  font-style: italic;
  line-height: 1.7;
  text-wrap: pretty;
}

.quote-card__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--line);
}

.quote-card__source {
  color: var(--muted);
  font-size: 0.68rem;
  font-weight: 700;
}

.guide-card {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 16px;
  color: #f7f1e5;
  background:
    radial-gradient(120% 100% at 0% 0%, rgba(201, 164, 92, 0.28), transparent 58%),
    linear-gradient(135deg, #132a52, #0b1b3a);
  border-color: rgba(201, 164, 92, 0.22);
}

.guide-card__icon {
  display: grid;
  width: 44px;
  height: 44px;
  flex: 0 0 44px;
  place-items: center;
  border: 1px solid rgba(201, 164, 92, 0.3);
  border-radius: 50%;
  color: var(--gold-bright);
}

.guide-card__body {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 2px;
}

.guide-card__body .eyebrow {
  color: var(--gold-bright);
}

.guide-card__body strong {
  font-family: var(--font-display);
  font-size: 1.15rem;
  font-weight: 500;
}

.guide-card__body > span:last-child {
  color: rgba(247, 241, 229, 0.66);
  font-size: 0.68rem;
  line-height: 1.4;
}

.free-mode-card {
  padding: 0;
}

.free-mode-card__row {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 15px 16px;
  border: 0;
  background: transparent;
  color: var(--text);
  text-align: left;
}

.free-mode-card__icon {
  display: grid;
  width: 40px;
  height: 40px;
  flex: 0 0 40px;
  place-items: center;
  border-radius: 12px;
  background: var(--gold-soft);
  color: var(--gold);
}

.free-mode-card__body {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 2px;
}

.free-mode-card__body strong {
  font-size: 0.8rem;
  font-weight: 800;
}

.free-mode-card__body > span {
  color: var(--muted);
  font-size: 0.66rem;
  line-height: 1.45;
}

.home-footer {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-top: 28px;
  padding: 0 4px;
  color: var(--muted);
}

.home-footer p {
  font-size: 0.64rem;
  line-height: 1.5;
}

.home-footer strong {
  color: var(--text-soft);
}
</style>
