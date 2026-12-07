<script setup lang="ts">
withDefaults(
  defineProps<{
    size?: number;
    muted?: boolean;
  }>(),
  { size: 38, muted: false }
);
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    class="logo-mark"
    :class="{ 'logo-mark--muted': muted }"
  >
    <circle cx="32" cy="32" r="30" stroke="currentColor" stroke-opacity="0.28" />
    <circle cx="32" cy="32" r="25" stroke="currentColor" stroke-opacity="0.16" />
    <path
      d="M19 42V30c0-7.2 5.8-13 13-13s13 5.8 13 13v12"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
    />
    <path d="M19 42h26" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
    <path
      d="M32 20.5c2.7 3.8 4.5 6.7 4.5 9.4 0 2.9-2 4.9-4.5 4.9s-4.5-2-4.5-4.9c0-1.7.8-3.4 2.1-5.2.4 1.7 1.1 2.7 2.1 3.5-.1-2.6 0-4.9.3-7.7Z"
      fill="currentColor"
    />
    <path
      d="M32 8.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2Z"
      fill="currentColor"
    />
  </svg>
</template>

<style scoped>
.logo-mark {
  color: var(--gold);
  flex: 0 0 auto;
}

.logo-mark--muted {
  color: var(--muted);
}
</style>
