<script setup lang="ts">
import { computed, toValue, type MaybeRefOrGetter } from "vue";
import { useI18n } from "../composables/useI18n";

const { tComputed } = useI18n();

const props = withDefaults(
  defineProps<{
    progress: number;
    size?: number;
    stroke?: number;
    label?: MaybeRefOrGetter<string>;
    trackColor?: string;
  }>(),
  { size: 68, stroke: 5, label: "", trackColor: "var(--line)" }
);

const radius = computed(() => (props.size - props.stroke) / 2);
const circumference = computed(() => 2 * Math.PI * radius.value);
const dash = computed(
  () => circumference.value * Math.min(1, Math.max(0, props.progress))
);

// Unwrap label in case it's a ComputedRef
const labelValue = computed(() => toValue(props.label));
const ariaValue = computed(
  () =>
    labelValue.value ||
    `${tComputed("common.progress_label").value}: ${Math.round(props.progress * 100)}%`
);
</script>

<template>
  <div
    class="progress-ring"
    :style="{ width: `${size}px`, height: `${size}px` }"
    role="img"
    :aria-label="ariaValue"
  >
    <svg :width="size" :height="size" :viewBox="`0 0 ${size} ${size}`">
      <circle
        :cx="size / 2"
        :cy="size / 2"
        :r="radius"
        fill="none"
        :stroke="trackColor"
        :stroke-width="stroke"
      />
      <circle
        class="progress-ring__value"
        :cx="size / 2"
        :cy="size / 2"
        :r="radius"
        fill="none"
        stroke="currentColor"
        :stroke-width="stroke"
        stroke-linecap="round"
        :stroke-dasharray="`${dash} ${circumference}`"
        :transform="`rotate(-90 ${size / 2} ${size / 2})`"
      />
    </svg>
    <div class="progress-ring__center">
      <slot>
        <strong>{{ Math.round(progress * 100) }}<small>%</small></strong>
      </slot>
    </div>
  </div>
</template>

<style scoped>
.progress-ring {
  position: relative;
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  color: var(--gold);
}

.progress-ring svg {
  position: absolute;
  inset: 0;
  transform: rotate(0deg);
}

.progress-ring__value {
  transition: stroke-dasharray 700ms cubic-bezier(0.22, 1, 0.36, 1);
}

.progress-ring__center {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  line-height: 1;
}

.progress-ring__center strong {
  font-family: var(--font-display);
  font-size: 1.25em;
  font-weight: 600;
}

.progress-ring__center small {
  margin-left: 1px;
  font-family: var(--font-ui);
  font-size: 0.45em;
  font-weight: 700;
}
</style>
