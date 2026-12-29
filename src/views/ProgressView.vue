<script setup lang="ts">
import { computed, type Component } from "vue";
import { useRouter } from "vue-router";
import {
  CalendarCheck,
  Check,
  Clock,
  Crown,
  Flame,
  Footprints,
  Headphones,
  Heart,
  Milestone,
  Moon,
  Sparkles,
  Star,
  Sun,
  Sunrise,
  Trophy,
  BookOpen
} from "lucide-vue-next";
import ProgressRing from "../components/ProgressRing.vue";
import AdventWreath from "../components/AdventWreath.vue";
import LogoMark from "../components/LogoMark.vue";
import {
  badgeDefinitions,
  completedCount,
  completedEntries,
  completionMode,
  completionPercent,
  getWeekProgress,
  isToday,
  isUnlocked,
  listenedCount,
  longestStreak,
  readCount,
  seasonIsOver,
  state,
  streak,
  totalMeditations,
  totalMinutes,
  unlockedBadges
} from "../composables/useAppState";
import { getMeditationsByWeek } from "../data";
import { formatShortDate } from "../utils/date";
import { showToast } from "../composables/useToast";
import { useI18n, weekLabel } from "../composables/useI18n";
import type { Meditation } from "../types";

const router = useRouter();
const { tComputed, t } = useI18n();

const iconMap: Record<string, Component> = {
  Sparkles,
  Flame,
  Footprints,
  Sun,
  Heart,
  CalendarCheck,
  Headphones,
  Milestone,
  Star,
  Moon,
  Sunrise,
  Crown
};

const weeks = computed(() =>
  getMeditationsByWeek().filter((week) => week.days.length > 0)
);
const recent = computed(() =>
  [...completedEntries.value]
    .sort(
      (a, b) =>
        new Date(state.progress[b.id]?.completedAt ?? 0).getTime() -
        new Date(state.progress[a.id]?.completedAt ?? 0).getTime()
    )
    .slice(0, 3)
);

function badgeIcon(name: string): Component {
  return iconMap[name] ?? Sparkles;
}

function openEntry(entry: Meditation) {
  if (!isUnlocked(entry)) {
    showToast(tComputed("common.not_available").value);
    return;
  }
  router.push({ name: "meditation", params: { id: entry.id } });
}

function dayLabel(entry: Meditation, index: number, list: Meditation[]): string {
  if (entry.date !== "2026-12-25") return String(entry.day);
  return index === 0 ? "N" : "D";
}

function isSecondChristmas(entry: Meditation): boolean {
  return entry.id.endsWith("-giorno");
}
</script>

<template>
  <main class="page progress">
    <header class="page-head">
      <p class="eyebrow">{{ tComputed("common.advent_2026") }}</p>
      <h1 class="display page-head__title">{{ tComputed("progress.title") }}</h1>
      <p class="page-head__sub">{{ tComputed("progress.subtitle") }}</p>
    </header>

    <section class="progress-hero card">
      <div class="progress-hero__ring">
        <ProgressRing
          :progress="completionPercent / 100"
          :size="132"
          :stroke="7"
          :label="tComputed('progress.total')"
        >
          <div class="progress-hero__center">
            <strong>{{ completionPercent }}<small>%</small></strong>
            <span>{{ completedCount }}/{{ totalMeditations }}</span>
          </div>
        </ProgressRing>
      </div>
      <div class="progress-hero__body">
        <p class="eyebrow">{{ tComputed("progress.journey_walked") }}</p>
        <h2 class="display">
          {{ completedCount === totalMeditations ? tComputed("progress.path_completed") : tComputed("progress.step_by_step") }}
        </h2>
        <p>
          {{ completedCount }} {{ t("common.out_of") }} {{ totalMeditations }} {{ tComputed("profile.meetings") }} {{ tComputed("common.completed") }}.
          {{ completedCount === 0 ? tComputed("progress.first_step_today") : tComputed("progress.continue_confidence") }}
        </p>
        <div class="progress-hero__chips">
          <span class="chip chip--gold"><Flame :size="12" /> {{ streak }} {{ tComputed("profile.days_streak") }}</span>
          <span class="chip"><Headphones :size="12" /> {{ listenedCount }} {{ tComputed("progress.listened_count") }}</span>
          <span class="chip"><BookOpen :size="12" /> {{ readCount }} {{ tComputed("progress.read_count") }}</span>
        </div>
      </div>
    </section>

    <section class="stats-grid" :aria-label="tComputed('progress.stats_label').value">
      <div class="stat-card card">
        <span class="stat-card__icon stat-card__icon--rose"><Flame :size="18" /></span>
        <strong>{{ streak }}</strong>
        <span>{{ tComputed("progress.current_streak") }}</span>
      </div>
      <div class="stat-card card">
        <span class="stat-card__icon stat-card__icon--gold"><Trophy :size="18" /></span>
        <strong>{{ longestStreak }}</strong>
        <span>{{ tComputed("progress.longest_streak") }}</span>
      </div>
      <div class="stat-card card">
        <span class="stat-card__icon stat-card__icon--sage"><Clock :size="18" /></span>
        <strong>{{ totalMinutes }}</strong>
        <span>{{ tComputed("progress.total_minutes") }}</span>
      </div>
      <div class="stat-card card">
        <span class="stat-card__icon stat-card__icon--blue"><Star :size="18" /></span>
        <strong>{{ unlockedBadges.length }}</strong>
        <span>{{ tComputed("progress.badges") }}</span>
      </div>
    </section>

    <AdventWreath v-if="!seasonIsOver" class="mt-24" />

    <section class="calendar-card card mt-24">
      <div class="section-head">
        <div>
          <p class="eyebrow">{{ tComputed("progress.thirty_meetings") }}</p>
          <h2 class="section-title">{{ tComputed("progress.advent_calendar") }}</h2>
        </div>
        <span class="chip">{{ completedCount }}/{{ totalMeditations }}</span>
      </div>

      <div class="calendar-weeks">
        <div v-for="week in weeks" :key="week.number" class="calendar-week">
          <div class="calendar-week__head">
            <span>{{ weekLabel(week) }} · {{ week.title }}</span>
            <span class="calendar-week__bar">
              <i
                :style="{ width: `${getWeekProgress(week.number).percent}%` }"
              />
            </span>
            <span class="calendar-week__count">
              {{ getWeekProgress(week.number).completed }}/{{ getWeekProgress(week.number).total }}
            </span>
          </div>
          <div class="calendar-grid">
            <button
              v-for="(entry, index) in week.days"
              :key="entry.id"
              type="button"
              class="calendar-day"
              :class="{
                'is-done': Boolean(state.progress[entry.id]),
                'is-today': isToday(entry),
                'is-locked': !isUnlocked(entry),
                'is-second': isSecondChristmas(entry)
              }"
              :aria-label="`${entry.title}, ${formatShortDate(entry.date)}`"
              @click="openEntry(entry)"
            >
              <span>{{ dayLabel(entry, index, week.days) }}</span>
              <Check
                v-if="state.progress[entry.id]"
                :size="11"
                class="calendar-day__check"
              />
              <span
                v-if="completionMode(entry.id) === 'listen' || completionMode(entry.id) === 'both'"
                class="calendar-day__audio"
              >
                <Headphones :size="8" />
              </span>
            </button>
          </div>
        </div>
      </div>

      <p class="calendar-legend">
        <span><i class="dot dot--done" /> {{ tComputed("journey.completed") }}</span>
        <span><i class="dot dot--today" /> {{ tComputed("today.today") }}</span>
        <span><i class="dot dot--locked" /> {{ tComputed("today.coming_soon") }}</span>
      </p>
    </section>

    <section class="badges-section mt-24">
      <div class="section-head">
        <div>
          <p class="eyebrow">{{ tComputed("progress.badges") }}</p>
          <h2 class="section-title">{{ tComputed("progress.collection") }}</h2>
        </div>
        <span class="chip chip--gold">
          {{ unlockedBadges.length }}/{{ badgeDefinitions.length }}
        </span>
      </div>

      <div class="badges-grid">
        <article
          v-for="badge in badgeDefinitions"
          :key="badge.id"
          class="badge-card card"
          :class="[
            `badge-card--${badge.tone}`,
            { 'is-unlocked': badge.unlocked() }
          ]"
        >
          <span class="badge-card__icon">
            <component :is="badgeIcon(badge.icon)" :size="21" />
          </span>
          <div class="badge-card__body">
            <strong>{{ badge.title }}</strong>
            <span>{{ badge.description }}</span>
            <span v-if="!badge.unlocked() && badge.progress" class="badge-card__progress">
              {{ badge.progress() }}
            </span>
          </div>
          <Check v-if="badge.unlocked()" :size="15" class="badge-card__check" />
        </article>
      </div>
    </section>

    <section v-if="recent.length" class="recent-section mt-24">
      <div class="section-head">
        <div>
          <p class="eyebrow">{{ tComputed("progress.last_steps") }}</p>
          <h2 class="section-title">{{ tComputed("progress.recent") }}</h2>
        </div>
      </div>
      <div class="recent-list card">
        <button
          v-for="entry in recent"
          :key="entry.id"
          type="button"
          class="recent-row"
          @click="openEntry(entry)"
        >
          <span class="recent-row__icon"><Check :size="14" /></span>
          <span class="recent-row__body">
            <strong>{{ entry.title }}</strong>
            <span>
              {{ formatShortDate(entry.date) }} ·
              {{ completionMode(entry.id) === "listen" ? tComputed("common.listening") : tComputed("common.reading") }}
            </span>
          </span>
          <span class="recent-row__week">{{ entry.source ? "VN" : `S${entry.week}` }}</span>
        </button>
      </div>
    </section>

    <footer class="progress-footer">
      <LogoMark :size="26" muted />
      <p>
        {{ tComputed("progress.quote") }}
      </p>
    </footer>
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

.progress-hero {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px 18px;
  background:
    radial-gradient(120% 100% at 0% 0%, var(--gold-soft), transparent 58%),
    var(--surface);
}

.progress-hero__ring {
  color: var(--gold);
}

.progress-hero__center {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.progress-hero__center strong {
  font-family: var(--font-display);
  font-size: 2rem;
  font-weight: 600;
  line-height: 1;
}

.progress-hero__center strong small {
  font-size: 0.42em;
}

.progress-hero__center span {
  color: var(--muted);
  font-size: 0.6rem;
  font-weight: 700;
}

.progress-hero__body {
  min-width: 0;
  flex: 1;
}

.progress-hero__body h2 {
  margin: 3px 0 5px;
  font-size: 1.5rem;
  line-height: 1.05;
}

.progress-hero__body p:not(.eyebrow) {
  color: var(--muted);
  font-family: var(--font-body);
  font-size: 0.76rem;
  line-height: 1.5;
}

.progress-hero__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 10px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 9px;
  margin-top: 12px;
}

.stat-card {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 14px;
  border-radius: 18px;
}

.stat-card__icon {
  display: grid;
  width: 32px;
  height: 32px;
  margin-bottom: 5px;
  place-items: center;
  border-radius: 10px;
}

.stat-card__icon--rose {
  background: rgba(138, 61, 76, 0.1);
  color: var(--rose);
}

.stat-card__icon--gold {
  background: var(--gold-soft);
  color: var(--gold);
}

.stat-card__icon--sage {
  background: rgba(94, 117, 100, 0.12);
  color: var(--sage);
}

.stat-card__icon--blue {
  background: rgba(22, 48, 92, 0.1);
  color: var(--blue-2);
}

[data-theme="dark"] .stat-card__icon--blue {
  background: rgba(201, 216, 248, 0.1);
  color: var(--blue-2);
}

.stat-card strong {
  font-family: var(--font-display);
  font-size: 1.6rem;
  font-weight: 600;
  line-height: 1;
}

.stat-card > span:last-child {
  color: var(--muted);
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  text-transform: uppercase;
}

.section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.section-head .section-title {
  margin-top: 2px;
}

.calendar-card {
  padding: 18px 16px 14px;
}

.calendar-weeks {
  display: flex;
  flex-direction: column;
  gap: 13px;
}

.calendar-week__head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
  color: var(--muted);
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.calendar-week__bar {
  height: 3px;
  flex: 1;
  overflow: hidden;
  border-radius: 999px;
  background: var(--surface-2);
}

.calendar-week__bar i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--gold);
  transition: width 600ms ease;
}

.calendar-week__count {
  font-size: 0.56rem;
}

.calendar-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.calendar-day {
  position: relative;
  display: grid;
  width: 38px;
  height: 38px;
  place-items: center;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface-2);
  color: var(--muted);
  font-family: var(--font-display);
  font-size: 0.95rem;
  font-weight: 600;
  transition:
    background 160ms ease,
    border-color 160ms ease,
    color 160ms ease,
    transform 160ms ease;
}

.calendar-day:hover {
  border-color: var(--line-strong);
  transform: translateY(-1px);
}

.calendar-day.is-locked {
  opacity: 0.4;
}

.calendar-day.is-today {
  border-color: var(--gold);
  box-shadow: 0 0 0 2px var(--gold-soft);
  color: var(--gold);
}

.calendar-day.is-done {
  border-color: transparent;
  background: linear-gradient(135deg, var(--gold-bright), var(--gold));
  color: #1b160d;
}

.calendar-day.is-second {
  border-radius: 12px 12px 4px 4px;
}

.calendar-day__check {
  position: absolute;
  right: 3px;
  bottom: 2px;
}

.calendar-day__audio {
  position: absolute;
  top: 2px;
  left: 3px;
  display: grid;
  place-items: center;
  color: currentColor;
  opacity: 0.7;
}

.calendar-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 14px;
  padding-top: 10px;
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 0.58rem;
  font-weight: 700;
}

.calendar-legend span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.dot {
  display: inline-block;
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.dot--done { background: var(--gold); }
.dot--today { border: 1px solid var(--gold); }
.dot--locked { background: var(--surface-3); }

.badges-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 9px;
}

.badge-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 13px;
  border-radius: 18px;
  opacity: 0.62;
  filter: grayscale(0.6);
}

.badge-card.is-unlocked {
  opacity: 1;
  filter: none;
}

.badge-card__icon {
  display: grid;
  width: 38px;
  height: 38px;
  place-items: center;
  border-radius: 12px;
  background: var(--surface-2);
  color: var(--muted);
}

.badge-card--gold.is-unlocked .badge-card__icon {
  background: var(--gold-soft);
  color: var(--gold);
}

.badge-card--rose.is-unlocked .badge-card__icon {
  background: rgba(138, 61, 76, 0.12);
  color: var(--rose);
}

.badge-card--blue.is-unlocked .badge-card__icon {
  background: rgba(22, 48, 92, 0.12);
  color: var(--blue-2);
}

.badge-card--sage.is-unlocked .badge-card__icon {
  background: rgba(94, 117, 100, 0.14);
  color: var(--sage);
}

.badge-card__body {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.badge-card__body strong {
  font-size: 0.78rem;
  font-weight: 800;
  line-height: 1.2;
}

.badge-card__body > span {
  color: var(--muted);
  font-size: 0.62rem;
  line-height: 1.4;
}

.badge-card__progress {
  margin-top: 3px;
  color: var(--gold) !important;
  font-size: 0.58rem !important;
  font-weight: 800;
}

.badge-card__check {
  position: absolute;
  top: 13px;
  right: 13px;
  color: var(--sage);
}

.recent-list {
  padding: 4px;
}

.recent-row {
  display: flex;
  align-items: center;
  gap: 11px;
  width: 100%;
  padding: 11px;
  border: 0;
  border-radius: 13px;
  background: transparent;
  text-align: left;
}

.recent-row:hover {
  background: var(--surface-2);
}

.recent-row__icon {
  display: grid;
  width: 28px;
  height: 28px;
  flex: 0 0 28px;
  place-items: center;
  border-radius: 50%;
  background: rgba(94, 117, 100, 0.13);
  color: var(--sage);
}

.recent-row__body {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 1px;
}

.recent-row__body strong {
  overflow: hidden;
  font-size: 0.78rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.recent-row__body span {
  color: var(--muted);
  font-size: 0.62rem;
}

.recent-row__week {
  color: var(--gold);
  font-size: 0.6rem;
  font-weight: 800;
}

.progress-footer {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  margin-top: 28px;
  padding: 0 4px;
  color: var(--muted);
}

.progress-footer p {
  font-family: var(--font-body);
  font-size: 0.64rem;
  font-style: italic;
  line-height: 1.5;
}
</style>
