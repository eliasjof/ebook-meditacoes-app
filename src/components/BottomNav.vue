<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { Home, BookOpen, Trophy, User } from "lucide-vue-next";

const route = useRoute();

const items = [
  { to: "/", label: "Hoje", icon: Home, match: ["/"] },
  { to: "/caminho", label: "Caminho", icon: BookOpen, match: ["/caminho"] },
  { to: "/progresso", label: "Progresso", icon: Trophy, match: ["/progresso"] },
  { to: "/perfil", label: "Perfil", icon: User, match: ["/perfil"] }
];

const isActive = (match: string[]) => {
  if (match.includes("/") && route.path === "/") return true;
  return match.some((path) => path !== "/" && route.path.startsWith(path));
};

const currentLabel = computed(
  () => items.find((item) => isActive(item.match))?.label ?? ""
);
</script>

<template>
  <nav class="bottom-nav" aria-label="Navegação principal">
    <div class="bottom-nav__inner">
      <RouterLink
        v-for="item in items"
        :key="item.to"
        :to="item.to"
        class="nav-item"
        :class="{ 'is-active': isActive(item.match) }"
        :aria-label="item.label"
        :aria-current="isActive(item.match) ? 'page' : undefined"
      >
        <component :is="item.icon" aria-hidden="true" />
        <span>{{ item.label }}</span>
      </RouterLink>
    </div>
    <span class="sr-only">Seção atual: {{ currentLabel }}</span>
  </nav>
</template>
