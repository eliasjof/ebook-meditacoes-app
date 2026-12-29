<script setup lang="ts">
import { computed } from "vue";
import {
  CalendarDays,
  Check,
  ChevronRight,
  Lock,
  Sparkles,
  Unlock
} from "lucide-vue-next";
import MeditationRow from "../components/MeditationRow.vue";
import ProgressRing from "../components/ProgressRing.vue";
import LogoMark from "../components/LogoMark.vue";
import {
  completedCount,
  completionPercent,
  currentWeek,
  getWeekProgress,
  state,
  totalMeditations,
  updateSettings
} from "../composables/useAppState";
import { getMeditationsByWeek, getWeeksList } from "../data";
import { formatShortDate } from "../utils/date";
import { useI18n, weekLabel } from "../composables/useI18n";

const { tComputed, t } = useI18n();

const weeks = computed(() => {
  const weekDays = getMeditationsByWeek();
  const weekInfos = getWeeksList();
  return weekInfos
    .map((weekInfo) => {
      const days = weekDays.find((w) => w.number === weekInfo.number)?.days ?? [];
      return { ...weekInfo, days };
    })
    .filter((week) => week.days.length > 0);
});
const completedWeeks = computed(
  () => weeks.value.filter((week) => getWeekProgress(week.number).complete).length
);

function weekDates(weekNumber: number): string {
  const week = weeks.value.find((item) => item.number === weekNumber);
  const days = week?.days ?? [];
  if (!days.length) return "";
  const first = days[0];
  const last = days[days.length - 1];
  if (first.date === last.date) return formatShortDate(first.date);
  return `${formatShortDate(first.date)} – ${formatShortDate(last.date)}`;
}

function toggleFreeMode() {
  updateSettings({ freeMode: !state.settings.freeMode });
}
</script>

<template>
  <main class="page journey">
    <header class="page-head">
      <p class="eyebrow">{{ tComputed("home.advent_year") }}</p>
      <h1 class="display page-head__title">{{ tComputed("journey.title") }}</h1>
      <p class="page-head__sub">{{ tComputed("journey.subtitle") }}</p>
    </header>

    <section class="journey-progress card" :aria-label="tComputed('journey.progress_general').value">
      <ProgressRing
        :progress="completionPercent / 100"
        :size="78"
        :stroke="5"
        :label="tComputed('journey.progress_path')"
      >
        <strong>{{ completedCount }}<small>/{{ totalMeditations }}</small></strong>
      </ProgressRing>
      <div class="journey-progress__body">
        <p class="eyebrow">{{ tComputed("journey.journey") }}</p>
        <strong class="journey-progress__title">
          {{ completedCount }} {{ t("common.out_of") }} {{ totalMeditations }} {{ tComputed("profile.meetings") }}
        </strong>
        <span>
          {{ completedWeeks }} {{ t("common.out_of") }} {{ weeks.length }} {{ t("journey.week_lower") }} {{ tComputed("journey.weeks_completed") }} · {{ completionPercent }}%
        </span>
        <div class="journey-progress__track">
          <span :style="{ width: `${completionPercent}%` }" />
        </div>
      </div>
    </section>

    <button
      type="button"
      class="free-mode card"
      :class="{ 'is-on': state.settings.freeMode }"
      :aria-pressed="state.settings.freeMode"
      @click="toggleFreeMode"
    >
      <span class="free-mode__icon">
        <Unlock v-if="state.settings.freeMode" :size="18" />
        <Lock v-else :size="18" />
      </span>
      <span class="free-mode__body">
        <strong>{{ tComputed("profile.free_mode") }}</strong>
        <span v-if="state.settings.freeMode">
          {{ tComputed("profile.free_mode_on") }}
        </span>
        <span v-else>
          {{ tComputed("profile.free_mode_off") }}
        </span>
      </span>
      <span class="switch" :class="{ 'is-on': state.settings.freeMode }" aria-hidden="true" />
    </button>

    <section class="season-card card">
      <img
        src="/images/visitation.webp"
        alt="Giotto di Bondone, Visitazione, 1306"
        class="season-card__image"
        loading="lazy"
      />
      <div class="season-card__body">
        <p class="eyebrow">{{ tComputed("journey.walking_time") }}</p>
        <h2 class="display season-card__title">{{ tComputed("journey.come_lord") }}</h2>
        <p>{{ tComputed("journey.walking_text") }}</p>
      </div>
    </section>

    <section
      v-for="week in weeks"
      :key="week.number"
      class="week-card card"
      :class="{ 'is-current': currentWeek === week.number }"
    >
      <header class="week-head">
        <div class="week-head__art">
          <img
            :src="`/images/${week.artwork}`"
            :alt="`${week.artworkTitle}, ${week.artist}`"
            loading="lazy"
          />
          <span v-if="currentWeek === week.number" class="week-head__badge">
            <Sparkles :size="11" /> {{ tComputed("journey.current_week") }}
          </span>
        </div>
        <div class="week-head__body">
          <p class="eyebrow">{{ weekLabel(week) }}</p>
          <h2 class="display week-head__title">{{ week.title }}</h2>
          <p v-if="week.titlePt !== week.title" class="week-head__sub">{{ week.titlePt }}</p>
          <p class="week-head__dates">
            <CalendarDays :size="13" />
            {{ weekDates(week.number) }}
          </p>
        </div>
        <ProgressRing
          :progress="(getWeekProgress(week.number).percent ?? 0) / 100"
          :size="52"
          :stroke="4"
          :label="`${t('journey.week_progress')} ${week.number}`"
        >
          <Check
            v-if="getWeekProgress(week.number).complete"
            :size="19"
          />
          <strong v-else>{{ getWeekProgress(week.number).completed }}</strong>
        </ProgressRing>
      </header>

      <p class="week-art-caption">
        {{ week.artworkTitle }} · {{ week.artist }}
      </p>

      <div class="week-days">
        <MeditationRow
          v-for="day in week.days"
          :key="day.id"
          :entry="day"
        />
      </div>
    </section>

    <footer class="journey-footer">
      <LogoMark :size="26" muted />
      <p>
        {{ state.settings.freeMode ? tComputed("profile.free_mode_active") : tComputed("journey.one_day_at_time") }}
        {{ tComputed("journey.content_source") }}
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

.journey-progress {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 18px;
}

.journey-progress__body {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 3px;
}

.journey-progress__title {
  font-family: var(--font-display);
  font-size: 1.3rem;
  font-weight: 600;
  line-height: 1.1;
}

.journey-progress__body > span {
  color: var(--muted);
  font-size: 0.7rem;
}

.journey-progress__track {
  height: 4px;
  margin-top: 8px;
  overflow: hidden;
  border-radius: 999px;
  background: var(--surface-2);
}

.journey-progress__track span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--gold-bright), var(--gold));
  transition: width 700ms ease;
}

.free-mode {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  margin-top: 12px;
  padding: 13px 14px;
  text-align: left;
  border-radius: 18px;
}

.free-mode__icon {
  display: grid;
  width: 38px;
  height: 38px;
  flex: 0 0 38px;
  place-items: center;
  border-radius: 50%;
  background: var(--surface-2);
  color: var(--muted);
}

.free-mode.is-on .free-mode__icon {
  background: var(--gold-soft);
  color: var(--gold);
}

.free-mode__body {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 1px;
}

.free-mode__body strong {
  font-size: 0.8rem;
  font-weight: 800;
}

.free-mode__body span {
  color: var(--muted);
  font-size: 0.68rem;
  line-height: 1.4;
}

.season-card {
  display: flex;
  gap: 0;
  margin-top: 24px;
  overflow: hidden;
  padding: 0;
}

.season-card__image {
  width: 42%;
  min-height: 190px;
  object-fit: cover;
  object-position: center;
}

.season-card__body {
  flex: 1;
  padding: 17px 16px;
}

.season-card__title {
  margin: 4px 0 7px;
  font-size: 1.65rem;
}

.season-card__body p:last-child {
  color: var(--muted);
  font-family: var(--font-body);
  font-size: 0.78rem;
  line-height: 1.55;
}

.week-card {
  margin-top: 22px;
  overflow: hidden;
  padding: 0;
}

.week-card.is-current {
  border-color: rgba(201, 164, 92, 0.42);
}

.week-head {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 14px 10px;
}

.week-head__art {
  position: relative;
  width: 92px;
  height: 100px;
  flex: 0 0 92px;
  overflow: hidden;
  border-radius: 15px;
  background: var(--surface-2);
}

.week-head__art img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.week-head__badge {
  position: absolute;
  right: 4px;
  bottom: 4px;
  left: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding: 3px 4px;
  border-radius: 7px;
  background: rgba(8, 16, 32, 0.72);
  color: #fff3d8;
  font-size: 0.48rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  backdrop-filter: blur(6px);
}

.week-head__body {
  min-width: 0;
  flex: 1;
}

.week-head__title {
  margin-top: 2px;
  font-size: 1.38rem;
  line-height: 1.05;
  text-wrap: balance;
}

.week-head__sub {
  margin-top: 2px;
  color: var(--gold);
  font-family: var(--font-body);
  font-size: 0.72rem;
  font-style: italic;
}

.week-head__dates {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 8px;
  color: var(--muted);
  font-size: 0.62rem;
  font-weight: 700;
}

.week-head :deep(.progress-ring) {
  color: var(--gold);
}

.week-art-caption {
  padding: 0 16px 10px;
  color: var(--muted);
  font-size: 0.56rem;
  letter-spacing: 0.03em;
  text-align: right;
}

.week-days {
  padding: 2px 6px 8px;
  border-top: 1px solid var(--line);
}

.week-days :deep(.list-row + .list-row) {
  border-top: 1px solid var(--line);
  border-radius: 0;
}

.journey-footer {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  margin-top: 28px;
  padding: 0 4px;
  color: var(--muted);
}

.journey-footer p {
  font-size: 0.62rem;
  line-height: 1.5;
}
</style>
