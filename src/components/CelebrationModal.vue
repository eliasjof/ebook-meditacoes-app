<script setup lang="ts">
import { computed, onBeforeUnmount, watch } from "vue";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Check,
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
  X
} from "lucide-vue-next";
import type { BadgeDefinition, Meditation } from "../types";
import { totalMeditations } from "../composables/useAppState";
import { useI18n } from "../composables/useI18n";

const { tComputed, t } = useI18n();

const props = defineProps<{
  show: boolean;
  entry: Meditation;
  mode: "read" | "listen";
  newBadges: BadgeDefinition[];
  streak: number;
  completedCount: number;
  nextEntry?: Meditation | null;
}>();

const emit = defineEmits<{
  close: [];
  next: [entry: Meditation];
  progress: [];
}>();

const iconMap = {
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
} as const;

const confetti = Array.from({ length: 34 }, (_, index) => {
  const colors = ["#c9a45c", "#f0d9a4", "#8a3d4c", "#5e7564", "#f7f1e5"];
  return {
    id: index,
    left: `${(index * 37 + 11) % 100}%`,
    delay: `${(index % 9) * 0.13}s`,
    duration: `${2.3 + (index % 7) * 0.22}s`,
    color: colors[index % colors.length],
    rotate: `${(index * 47) % 360}deg`,
    size: `${5 + (index % 4) * 2}px`
  };
});

function badgeIcon(name: string) {
  return (iconMap as Record<string, unknown>)[name] ?? Sparkles;
}

const modeLabel = computed(() =>
  props.mode === "listen"
    ? tComputed("celebration.listen").value
    : tComputed("celebration.read").value
);

const nextLabel = computed(() =>
  props.nextEntry
    ? tComputed("celebration.next").value
    : tComputed("celebration.see_progress").value
);

function handleNext() {
  if (props.nextEntry) emit("next", props.nextEntry);
  else emit("progress");
}

watch(
  () => props.show,
  (show) => {
    document.body.style.overflow = show ? "hidden" : "";
  }
);

onBeforeUnmount(() => {
  document.body.style.overflow = "";
});
</script>

<template>
  <Teleport to="body">
    <Transition name="celebrate">
      <div
        v-if="show"
        class="celebration-backdrop"
        role="dialog"
        aria-modal="true"
        aria-labelledby="celebration-title"
        @click.self="emit('close')"
      >
        <div class="confetti" aria-hidden="true">
          <span
            v-for="piece in confetti"
            :key="piece.id"
            :style="{
              left: piece.left,
              animationDelay: piece.delay,
              animationDuration: piece.duration,
              background: piece.color,
              transform: `rotate(${piece.rotate})`,
              width: piece.size,
              height: piece.size
            }"
          />
        </div>

        <div class="celebration card">
          <button
            type="button"
            class="celebration__close"
            :aria-label="t('common.close')"
            @click="emit('close')"
          >
            <X :size="18" />
          </button>

          <div class="celebration__halo">
            <span class="celebration__ring" aria-hidden="true" />
            <span class="celebration__check"><Check :size="34" /></span>
          </div>

          <p class="eyebrow">{{ tComputed("celebration.completed") }}</p>
          <h2 id="celebration-title" class="display celebration__title">
            {{ entry.title }}
          </h2>
          <p class="celebration__mode">
            <BookOpen v-if="mode === 'read'" :size="14" />
            <Headphones v-else :size="14" />
            {{ modeLabel }}
          </p>

          <div class="celebration__stats">
            <div>
              <strong>{{ streak }}</strong>
              <span>{{ streak === 1 ? tComputed("celebration.streak_day") : tComputed("celebration.streak_days") }}</span>
            </div>
            <div>
              <strong>{{ completedCount }}<small>/{{ totalMeditations }}</small></strong>
              <span>{{ tComputed("celebration.meetings") }}</span>
            </div>
            <div>
              <strong>{{ entry.minutes }}</strong>
              <span>{{ tComputed("celebration.minutes") }}</span>
            </div>
          </div>

          <div v-if="newBadges.length" class="celebration__badges">
            <p class="celebration__badges-title">
              <Sparkles :size="13" /> {{ tComputed("celebration.new_badge") }}
            </p>
            <div
              v-for="badge in newBadges"
              :key="badge.id"
              class="celebration__badge"
            >
              <span class="celebration__badge-icon">
                <component :is="badgeIcon(badge.icon)" :size="19" />
              </span>
              <div>
                <strong>{{ badge.title }}</strong>
                <span>{{ badge.description }}</span>
              </div>
            </div>
          </div>

          <p v-else class="celebration__quote">
            {{ tComputed("celebration.quote") }}
          </p>

          <div class="celebration__actions">
            <button type="button" class="btn btn--outline" @click="emit('close')">
              {{ tComputed("celebration.amen") }}
            </button>
            <button type="button" class="btn btn--primary" @click="handleNext">
              {{ nextLabel }}
              <ArrowRight :size="16" />
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.celebration-backdrop {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: grid;
  overflow-y: auto;
  padding: 22px;
  place-items: center;
  background: rgba(3, 8, 18, 0.68);
  backdrop-filter: blur(8px);
}

.confetti {
  position: fixed;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.confetti span {
  position: absolute;
  top: -20px;
  border-radius: 2px;
  opacity: 0;
  animation: confetti-fall linear forwards;
}

.celebration {
  position: relative;
  z-index: 1;
  width: min(100%, 400px);
  padding: 28px 22px 22px;
  text-align: center;
  animation: pop-in 420ms cubic-bezier(0.22, 1, 0.36, 1);
}

.celebration__close {
  position: absolute;
  top: 12px;
  right: 12px;
  display: grid;
  width: 34px;
  height: 34px;
  place-items: center;
  border: 0;
  border-radius: 50%;
  background: var(--surface-2);
  color: var(--muted);
}

.celebration__halo {
  position: relative;
  display: grid;
  width: 96px;
  height: 96px;
  margin: 0 auto 14px;
  place-items: center;
}

.celebration__ring {
  position: absolute;
  inset: 0;
  border: 1px solid rgba(201, 164, 92, 0.4);
  border-radius: 50%;
  animation: halo-pulse 2.4s ease-in-out infinite;
}

.celebration__ring::before {
  content: "";
  position: absolute;
  inset: 9px;
  border: 1px solid rgba(201, 164, 92, 0.22);
  border-radius: 50%;
}

.celebration__check {
  display: grid;
  width: 68px;
  height: 68px;
  place-items: center;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--gold-bright), var(--gold));
  color: #1b160d;
  box-shadow: 0 12px 30px rgba(169, 127, 55, 0.28);
}

.celebration__title {
  margin-top: 4px;
  font-size: 1.95rem;
  line-height: 1.02;
  text-wrap: balance;
}

.celebration__mode {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-top: 8px;
  color: var(--muted);
  font-size: 0.7rem;
  font-weight: 700;
}

.celebration__stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  margin-top: 18px;
  padding: 13px 8px;
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}

.celebration__stats div {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.celebration__stats strong {
  font-family: var(--font-display);
  font-size: 1.55rem;
  font-weight: 600;
  line-height: 1;
}

.celebration__stats strong small {
  color: var(--muted);
  font-family: var(--font-ui);
  font-size: 0.5em;
  font-weight: 700;
}

.celebration__stats span {
  color: var(--muted);
  font-size: 0.56rem;
  font-weight: 700;
  line-height: 1.3;
}

.celebration__badges {
  margin-top: 15px;
  text-align: left;
}

.celebration__badges-title {
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--gold);
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.celebration__badge {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 8px;
  padding: 10px;
  border: 1px solid rgba(201, 164, 92, 0.28);
  border-radius: 14px;
  background: var(--gold-soft);
}

.celebration__badge-icon {
  display: grid;
  width: 38px;
  height: 38px;
  flex: 0 0 38px;
  place-items: center;
  border-radius: 50%;
  background: var(--surface);
  color: var(--gold);
}

.celebration__badge div {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.celebration__badge strong {
  font-size: 0.78rem;
  font-weight: 800;
}

.celebration__badge span {
  color: var(--muted);
  font-size: 0.62rem;
  line-height: 1.35;
}

.celebration__quote {
  margin-top: 15px;
  color: var(--muted);
  font-family: var(--font-body);
  font-size: 0.78rem;
  font-style: italic;
  line-height: 1.5;
}

.celebration__actions {
  display: flex;
  gap: 8px;
  margin-top: 20px;
}

.celebration__actions .btn {
  flex: 1;
}

.celebrate-enter-active,
.celebrate-leave-active {
  transition: opacity 220ms ease;
}

.celebrate-enter-from,
.celebrate-leave-to {
  opacity: 0;
}

@keyframes pop-in {
  from {
    opacity: 0;
    transform: translateY(16px) scale(0.96);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes halo-pulse {
  0%,
  100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.06);
    opacity: 0.6;
  }
}

@keyframes confetti-fall {
  0% {
    opacity: 1;
    transform: translate3d(0, -20px, 0) rotate(0deg);
  }
  100% {
    opacity: 0;
    transform: translate3d(40px, 105vh, 0) rotate(540deg);
  }
}
</style>
