<script setup lang="ts">
import { computed } from "vue";
import {
  weekProgress,
  completedCount,
  completionPercent,
  currentWeek,
  totalMeditations
} from "../composables/useAppState";
import { getWeeksList } from "../data";
import { useI18n } from "../composables/useI18n";

const { t, tComputed } = useI18n();

const candleColors = {
  1: { 
    body: "linear-gradient(180deg, #6b4f8a, #8b6fc7 40%, #6b4f8a)", 
    wax: "linear-gradient(180deg, rgba(139, 111, 199, 0.35), transparent 40%)",
    progress: "linear-gradient(180deg, rgba(107, 79, 138, 0.65), rgba(85, 55, 110, 0.85))"
  },
  2: { 
    body: "linear-gradient(180deg, #6b4f8a, #8b6fc7 40%, #6b4f8a)", 
    wax: "linear-gradient(180deg, rgba(139, 111, 199, 0.35), transparent 40%)",
    progress: "linear-gradient(180deg, rgba(107, 79, 138, 0.65), rgba(85, 55, 110, 0.85))"
  },
  3: { 
    body: "linear-gradient(180deg, #d47a9e, #e8a3c5 40%, #d47a9e)", 
    wax: "linear-gradient(180deg, rgba(232, 163, 197, 0.35), transparent 40%)",
    progress: "linear-gradient(180deg, rgba(212, 122, 158, 0.65), rgba(180, 90, 130, 0.85))"
  },
  4: { 
    body: "linear-gradient(180deg, #6b4f8a, #8b6fc7 40%, #6b4f8a)", 
    wax: "linear-gradient(180deg, rgba(139, 111, 199, 0.35), transparent 40%)",
    progress: "linear-gradient(180deg, rgba(107, 79, 138, 0.65), rgba(85, 55, 110, 0.85))"
  }
};

const candles = computed(() =>
  getWeeksList()
    .filter((week) => week.number <= 4)
    .map((week) => {
      const progress = weekProgress.value.find(
        (item) => item.week === week.number
      );
      const weekNum = week.number;
      const isCurrent = currentWeek.value === weekNum;
      const isPast = currentWeek.value > weekNum;
      const isComplete = progress?.complete ?? false;
      const hasProgress = (progress?.percent ?? 0) > 0;
      // Candle is lit if week is past, or current and complete
      const isLit = isPast || isComplete;
      // Current week shows ember if has progress but not complete
      const showEmber = isCurrent && hasProgress && !isComplete;
      return {
        ...week,
        completed: progress?.completed ?? 0,
        total: progress?.total ?? 0,
        percent: progress?.percent ?? 0,
        complete: isComplete,
        current: isCurrent,
        past: isPast,
        lit: isLit,
        showEmber,
        color: candleColors[weekNum as keyof typeof candleColors]
      };
    })
);

const roman = ["I", "II", "III", "IV"];
</script>

<template>
  <section class="wreath-card card" aria-labelledby="wreath-title">
    <div class="wreath-card__head">
      <div>
        <p class="eyebrow">{{ tComputed("common.advent_2026") }}</p>
        <h2 id="wreath-title" class="section-title">{{ tComputed("wreath.title") }}</h2>
      </div>
      <RouterLink to="/progresso" class="chip chip--gold">
        {{ completedCount }}/{{ totalMeditations }}
      </RouterLink>
    </div>

    <div class="wreath" :aria-label="tComputed('wreath.aria').value">
      <div class="wreath__base" aria-hidden="true" />
      <div
        v-for="(candle, index) in candles"
        :key="candle.number"
        class="candle-wrap"
        :class="{ 'is-current': candle.current, 'is-complete': candle.complete }"
      >
        <div class="candle" :style="`--candle-body: ${candle.color.body}; --candle-wax: ${candle.color.wax}; --candle-progress: ${candle.color.progress}`">
          <span v-if="candle.lit" class="candle__flame" aria-hidden="true" />
          <span v-else-if="candle.showEmber" class="candle__ember" aria-hidden="true" />
          <span class="candle__wick" aria-hidden="true" />
          <span class="candle__body" aria-hidden="true">
            <span class="candle__wax" />
            <span class="candle__progress" :style="{ height: `${candle.percent}%` }" />
          </span>
        </div>
        <span class="candle__label">{{ roman[index] }}</span>
        <span class="candle__count">{{ candle.completed }}/{{ candle.total }}</span>
      </div>
    </div>

    <div class="wreath-card__foot">
      <div class="wreath-card__track">
        <span :style="{ width: `${completionPercent}%` }" />
      </div>
      <p class="small muted">
        <strong>{{ completedCount }}</strong> {{ t("common.out_of") }} {{ totalMeditations }}
        {{ tComputed("wreath.completed_of") }}
      </p>
    </div>
  </section>
</template>

<style scoped>
.wreath-card {
  padding: 20px;
  overflow: hidden;
}

.wreath-card__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.wreath-card__head .section-title {
  margin-top: 3px;
}

.wreath {
  position: relative;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: clamp(20px, 8vw, 42px);
  height: 190px;
  margin: 10px 0 4px;
  padding: 0 8px 24px;
}

.wreath__base {
  position: absolute;
  right: 2%;
  bottom: 8px;
  left: 2%;
  height: 100px;
  border-radius: 50%;
  background:
    radial-gradient(ellipse at center, transparent 0 38%, rgba(58, 84, 63, 0.18) 39% 43%, transparent 44%),
    radial-gradient(ellipse at center, transparent 0 54%, #3e5b46 55% 62%, #2e4635 63% 74%, transparent 75%);
  opacity: 0.9;
  filter: drop-shadow(0 8px 12px rgba(20, 30, 20, 0.18));
}

[data-theme="dark"] .wreath__base {
  background:
    radial-gradient(ellipse at center, transparent 0 38%, rgba(132, 168, 137, 0.15) 39% 43%, transparent 44%),
    radial-gradient(ellipse at center, transparent 0 54%, #355440 55% 62%, #223b2b 63% 74%, transparent 75%);
}

.candle-wrap {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.candle {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 122px;
  padding-top: 14px;
}

.candle__body {
  position: relative;
  display: block;
  width: 24px;
  height: 88px;
  overflow: hidden;
  border-radius: 8px 8px 4px 4px;
  background: var(--candle-body, linear-gradient(90deg, #e5d5b8, #fff8e9 40%, #e7d8bd));
  box-shadow:
    inset -4px 0 8px rgba(120, 94, 55, 0.12),
    0 4px 10px rgba(40, 30, 15, 0.12);
}

.candle__wax {
  position: absolute;
  inset: 0;
  background: var(--candle-wax, linear-gradient(180deg, rgba(255, 255, 255, 0.35), transparent 40%));
}

.candle__progress {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  background: var(--candle-progress, linear-gradient(180deg, rgba(201, 164, 92, 0.65), rgba(169, 127, 55, 0.85)));
  transition: height 700ms cubic-bezier(0.22, 1, 0.36, 1);
}

.candle__wick {
  position: relative;
  z-index: 2;
  width: 2px;
  height: 9px;
  margin-bottom: -1px;
  border-radius: 2px;
  background: #3b2b1c;
}

.candle__flame,
.candle__ember {
  position: absolute;
  z-index: 3;
  top: -10px;
  left: 50%;
  width: 16px;
  height: 24px;
  transform: translateX(-50%);
  border-radius: 50% 50% 50% 50% / 65% 65% 35% 35%;
  background: radial-gradient(circle at 50% 70%, #fff9e6 0 22%, #f5cf7d 45%, #d5913d 72%, transparent 74%);
  filter: drop-shadow(0 0 9px rgba(232, 178, 84, 0.75));
  animation: flicker 2.8s ease-in-out infinite;
}

.candle__ember {
  top: 2px;
  width: 9px;
  height: 13px;
  opacity: 0.65;
  animation-duration: 4s;
}

.candle__label {
  color: var(--muted);
  font-family: var(--font-display);
  font-size: 1rem;
  font-weight: 600;
  letter-spacing: 0.08em;
}

.candle__count {
  color: var(--muted);
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.candle-wrap.is-current .candle__body {
  box-shadow:
    0 0 0 1px rgba(201, 164, 92, 0.55),
    0 0 22px rgba(201, 164, 92, 0.24),
    0 4px 10px rgba(40, 30, 15, 0.12);
}

.candle-wrap.is-complete .candle__label,
.candle-wrap:has(.candle__flame) .candle__label {
  color: var(--gold);
}

.wreath-card__foot {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding-top: 8px;
  border-top: 1px solid var(--line);
}

.wreath-card__foot p {
  text-align: center;
}

.wreath-card__foot strong {
  color: var(--gold);
}

.wreath-card__track {
  height: 4px;
  overflow: hidden;
  border-radius: 999px;
  background: var(--surface-2);
}

.wreath-card__track span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--gold-bright), var(--gold));
  transition: width 700ms cubic-bezier(0.22, 1, 0.36, 1);
}

@keyframes flicker {
  0%,
  100% {
    transform: translateX(-50%) scale(1) rotate(-1deg);
  }
  35% {
    transform: translateX(-50%) scale(1.06, 0.96) rotate(2deg);
  }
  65% {
    transform: translateX(-50%) scale(0.96, 1.04) rotate(-2deg);
  }
}
</style>
