<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import {
  BookOpen,
  Check,
  ChevronRight,
  Headphones,
  Lock
} from "lucide-vue-next";
import type { Meditation } from "../types";
import {
  completionMode,
  daysUntil,
  isToday,
  isUnlocked,
  state
} from "../composables/useAppState";
import { showToast } from "../composables/useToast";
import { useI18n, weekLabel } from "../composables/useI18n";
import { getWeek } from "../data";

const { t } = useI18n();

const props = withDefaults(
  defineProps<{
    entry: Meditation;
    showWeek?: boolean;
  }>(),
  { showWeek: false }
);

const router = useRouter();

const completed = computed(() => Boolean(state.progress[props.entry.id]));
const mode = computed(() => completionMode(props.entry.id));
const locked = computed(() => !isUnlocked(props.entry));
const today = computed(() => isToday(props.entry));
const wait = computed(() => daysUntil(props.entry));
const weekText = computed(
  () => props.entry.source?.label ?? weekLabel(getWeek(props.entry.week))
);

function open() {
  if (locked.value) {
    showToast(
      `${t("common.opens_in")} ${wait.value} ${t("common.days")}.`
    );
    return;
  }
  router.push({ name: "meditation", params: { id: props.entry.id } });
}
</script>

<template>
  <button
    type="button"
    class="list-row"
    :class="{
      'is-today': today,
      'is-done': completed,
      'is-locked': locked
    }"
    :aria-label="`${entry.title}${locked ? t('row.available_soon') : ''}`"
    @click="open"
  >
    <span class="list-row__day">{{ entry.day }}</span>
    <span class="list-row__body">
      <span class="list-row__title">{{ entry.title }}</span>
      <span class="list-row__meta">
        <span>{{ entry.weekday }}, {{ entry.dateLabel }}</span>
        <span v-if="showWeek">· {{ weekText }}</span>
        <span v-if="completed && mode" class="row-modes" :aria-label="t('journey.completed')">
          <BookOpen v-if="mode === 'read' || mode === 'both'" :size="12" />
          <Headphones v-if="mode === 'listen' || mode === 'both'" :size="12" />
        </span>
      </span>
    </span>
    <span class="list-row__end">
      <span v-if="locked" class="row-wait">{{ wait }}d</span>
      <Lock v-if="locked" :size="15" aria-hidden="true" />
      <Check v-else-if="completed" :size="17" class="row-check" aria-hidden="true" />
      <ChevronRight v-else :size="17" aria-hidden="true" />
    </span>
  </button>
</template>

<style scoped>
.row-modes {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  color: var(--gold);
}

.row-wait {
  font-size: 0.62rem;
  font-weight: 700;
  color: var(--muted);
}

.row-check {
  color: var(--sage);
}

.list-row__meta {
  flex-wrap: wrap;
}
</style>
