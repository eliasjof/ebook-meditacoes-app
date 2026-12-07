<script setup lang="ts">
import { computed, onMounted } from "vue";
import { RouterView, useRoute } from "vue-router";
import { CheckCircle2, AlertCircle, Info } from "lucide-vue-next";
import BottomNav from "./components/BottomNav.vue";
import { useToast } from "./composables/useToast";
import { useSpeech } from "./composables/useSpeech";

const route = useRoute();
const { items } = useToast();
const speech = useSpeech();

const showNav = computed(() => route.meta.showNav !== false);

onMounted(() => {
  speech.loadVoices();
});
</script>

<template>
  <div class="app-shell">
    <RouterView v-slot="{ Component }">
      <Transition name="page" mode="out-in">
        <component :is="Component" :key="route.path" />
      </Transition>
    </RouterView>

    <BottomNav v-if="showNav" />

    <div class="toast-stack" aria-live="polite" aria-atomic="false">
      <TransitionGroup name="toast">
        <div
          v-for="toast in items"
          :key="toast.id"
          class="toast"
          :class="`toast--${toast.tone}`"
        >
          <CheckCircle2 v-if="toast.tone === 'success'" :size="17" />
          <AlertCircle v-else-if="toast.tone === 'error'" :size="17" />
          <Info v-else :size="17" />
          <span>{{ toast.message }}</span>
        </div>
      </TransitionGroup>
    </div>
  </div>
</template>
