<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { Home, BookOpen, NotebookPen, Trophy, User } from "lucide-vue-next";
import { useI18n } from "../composables/useI18n";

const route = useRoute();
const { tComputed, t } = useI18n();

const items = [
  { to: "/", label: tComputed("nav.today"), icon: Home, match: ["/"] },
  { to: "/caminho", label: tComputed("nav.path"), icon: BookOpen, match: ["/caminho"] },
  { to: "/caderno", label: tComputed("nav.notebook"), icon: NotebookPen, match: ["/caderno"] },
  { to: "/progresso", label: tComputed("nav.progress"), icon: Trophy, match: ["/progresso"] },
  { to: "/perfil", label: tComputed("nav.profile"), icon: User, match: ["/perfil"] }
];

const isActive = (match: string[]) => {
  if (match.includes("/") && route.path === "/") return true;
  return match.some((path) => path !== "/" && route.path.startsWith(path));
};

const currentLabel = computed(
  () => items.find((item) => isActive(item.match))?.label.value ?? ""
);
</script>

<template>
  <nav class="bottom-nav" :aria-label="t('common.main_navigation')">
    <div class="bottom-nav__inner">
      <RouterLink
        v-for="item in items"
        :key="item.to"
        :to="item.to"
        class="nav-item"
        :class="{ 'is-active': isActive(item.match) }"
        :aria-label="item.label.value"
        :aria-current="isActive(item.match) ? 'page' : undefined"
      >
        <component :is="item.icon" aria-hidden="true" />
        <span>{{ item.label }}</span>
      </RouterLink>
    </div>
    <span class="sr-only">{{ t("common.current_section") }}: {{ currentLabel }}</span>
  </nav>
</template>
