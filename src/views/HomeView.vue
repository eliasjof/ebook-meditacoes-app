<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Clock,
  Flame,
  Headphones,
  Moon,
  Sparkles,
  Sun
} from "lucide-vue-next";
import LogoMark from "../components/LogoMark.vue";
import ProgressRing from "../components/ProgressRing.vue";
import AdventWreath from "../components/AdventWreath.vue";
import MeditationRow from "../components/MeditationRow.vue";
import {
  completedCount,
  completionPercent,
  daysUntil,
  displayName,
  featuredEntry,
  isToday,
  isUnlocked,
  resolvedTheme,
  state,
  streak,
  todayEntries,
  totalMinutes,
  updateSettings
} from "../composables/useAppState";
import { getWeek, meditations } from "../data";
import { formatShortDate, greeting } from "../utils/date";
import { showToast } from "../composables/useToast";
import type { Meditation } from "../types";

const router = useRouter();

const entry = computed(() => featuredEntry.value);
const week = computed(() => getWeek(entry.value.week));
const completed = computed(() => Boolean(state.progress[entry.value.id]));
const unlocked = computed(() => isUnlocked(entry.value));
const wait = computed(() => daysUntil(entry.value));
const today = computed(() => isToday(entry.value));
const secondaryToday = computed(() => todayEntries.value.slice(1));
const isDark = computed(() => resolvedTheme.value === "dark");

const featuredIndex = computed(() =>
  meditations.findIndex((item) => item.id === entry.value.id)
);

const upcoming = computed(() => {
  const next = meditations.slice(featuredIndex.value + 1, featuredIndex.value + 4);
  if (next.length) return next;
  return meditations.slice(-3);
});

const ctaLabel = computed(() => {
  if (!unlocked.value) {
    return wait.value === 1 ? "Abre amanhã" : `Abre em ${wait.value} dias`;
  }
  return completed.value ? "Reler encontro" : "Começar encontro";
});

function toggleTheme() {
  updateSettings({ theme: isDark.value ? "light" : "dark" });
}

function openFeatured() {
  if (!unlocked.value) {
    showToast(
      wait.value === 1
        ? "Este encontro abre amanhã."
        : `Este encontro abre em ${wait.value} dias.`
    );
    return;
  }
  router.push({ name: "meditation", params: { id: entry.value.id } });
}

function openEntry(item: Meditation) {
  if (!isUnlocked(item)) {
    const days = daysUntil(item);
    showToast(
      days === 1 ? "Este encontro abre amanhã." : `Este encontro abre em ${days} dias.`
    );
    return;
  }
  router.push({ name: "meditation", params: { id: item.id } });
}
</script>

<template>
  <main class="page home">
    <header class="home-header">
      <div class="brand">
        <LogoMark :size="42" />
        <div class="brand__text">
          <span class="brand__name">CMV Meditações</span>
          <span class="brand__tag">Advento &amp; Natal</span>
        </div>
      </div>
      <button
        type="button"
        class="icon-btn"
        :aria-label="isDark ? 'Ativar tema claro' : 'Ativar tema escuro'"
        @click="toggleTheme"
      >
        <Sun v-if="isDark" :size="19" />
        <Moon v-else :size="19" />
      </button>
    </header>

    <section class="greeting">
      <p class="eyebrow">Advento 2026 · Ano B</p>
      <h1 class="display greeting__title">
        {{ greeting() }},<br />
        <em>{{ displayName }}.</em>
      </h1>
      <p class="greeting__sub">
        Um pequeno encontro para hoje. Respire, abra o coração e deixe a Palavra
        encontrar você.
      </p>
    </section>

    <section class="today-card card" aria-labelledby="today-title">
      <div class="today-card__media">
        <img
          :src="`/images/${week.artwork}`"
          :alt="`${week.artworkTitle}, ${week.artist}`"
          class="today-card__image"
        />
        <div class="today-card__shade" aria-hidden="true" />
        <div class="today-card__top">
          <span class="chip chip--glass">
            <Sparkles :size="12" />
            {{ today ? "Hoje" : "Em destaque" }}
          </span>
          <span class="chip chip--glass">
            <Clock :size="12" />
            {{ entry.minutes }} min
          </span>
        </div>
        <div class="today-card__content">
          <p class="today-card__date">
            {{ entry.weekday }}, {{ formatShortDate(entry.date) }} · Semana
            {{ entry.week }}
          </p>
          <h2 id="today-title" class="display today-card__title">
            {{ entry.title }}
          </h2>
          <p class="today-card__gospel">{{ entry.gospelRef }}</p>
        </div>
      </div>

      <div class="today-card__foot">
        <div class="today-card__progress">
          <ProgressRing
            :progress="completed ? 1 : completionPercent / 100"
            :size="56"
            :stroke="4"
            label="Progresso da jornada"
          >
            <Check v-if="completed" :size="21" />
            <strong v-else>{{ completedCount }}<small>/30</small></strong>
          </ProgressRing>
          <div class="today-card__progress-text">
            <strong>{{ completed ? "Encontro concluído" : "Sua jornada" }}</strong>
            <span v-if="completed">
              Você já rezou este encontro. Pode voltar sempre.
            </span>
            <span v-else>
              {{ completedCount }} de 30 encontros · {{ completionPercent }}%
            </span>
          </div>
        </div>
        <button
          type="button"
          class="btn btn--primary today-card__cta"
          :class="{ 'is-locked': !unlocked }"
          @click="openFeatured"
        >
          {{ ctaLabel }}
          <ArrowRight :size="17" />
        </button>
      </div>
    </section>

    <div v-if="secondaryToday.length" class="secondary-today">
      <button
        v-for="item in secondaryToday"
        :key="item.id"
        type="button"
        class="secondary-today__item card"
        @click="openEntry(item)"
      >
        <span class="secondary-today__icon"><BookOpen :size="17" /></span>
        <span class="secondary-today__body">
          <span class="eyebrow">Também hoje</span>
          <strong>{{ item.title }}</strong>
          <span>{{ item.gospelRef }} · {{ item.minutes }} min</span>
        </span>
        <ChevronRight :size="18" />
      </button>
    </div>

    <section class="stats" aria-label="Resumo da jornada">
      <div class="stat card">
        <span class="stat__icon stat__icon--gold"><BookOpen :size="17" /></span>
        <strong>{{ completedCount }}<small>/30</small></strong>
        <span>Encontros</span>
      </div>
      <div class="stat card">
        <span class="stat__icon stat__icon--rose"><Flame :size="17" /></span>
        <strong>{{ streak }}<small> dias</small></strong>
        <span>Sequência</span>
      </div>
      <div class="stat card">
        <span class="stat__icon stat__icon--sage"><Clock :size="17" /></span>
        <strong>{{ totalMinutes }}<small> min</small></strong>
        <span>Em oração</span>
      </div>
    </section>

    <AdventWreath class="mt-24" />

    <section class="next-section mt-24">
      <div class="section-head">
        <div>
          <p class="eyebrow">Continue</p>
          <h2 class="section-title">Próximos encontros</h2>
        </div>
        <RouterLink to="/caminho" class="text-link">
          Ver todos <ChevronRight :size="14" />
        </RouterLink>
      </div>
      <div class="next-list card">
        <MeditationRow
          v-for="item in upcoming"
          :key="item.id"
          :entry="item"
          show-week
        />
      </div>
    </section>

    <section class="quote-card card mt-24">
      <span class="quote-card__mark" aria-hidden="true">“</span>
      <p class="quote-card__eyebrow">Para guardar no coração</p>
      <blockquote class="quote-card__text">
        {{ entry.excerpt }}
      </blockquote>
      <div class="quote-card__foot">
        <span class="quote-card__source">{{ entry.gospelRef }}</span>
        <button type="button" class="text-link" @click="openFeatured">
          Ler meditação <ArrowRight :size="14" />
        </button>
      </div>
    </section>

    <RouterLink to="/guia" class="guide-card card mt-24">
      <span class="guide-card__icon"><Headphones :size="20" /></span>
      <span class="guide-card__body">
        <span class="eyebrow">Novo por aqui?</span>
        <strong>Conheça o método de Santo Inácio</strong>
        <span>Dez passos simples para rezar com o coração inteiro.</span>
      </span>
      <ChevronRight :size="19" />
    </RouterLink>

    <footer class="home-footer">
      <LogoMark :size="28" muted />
      <p>
        Conteúdo original da <strong>Comunidade Missionária de Villaregia</strong>.
        Leitura, áudio e progresso neste aplicativo.
      </p>
    </footer>
  </main>
</template>

<style scoped>
.home {
  padding-top: 18px;
}

.home-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.brand__text {
  display: flex;
  flex-direction: column;
  line-height: 1.05;
}

.brand__name {
  font-family: var(--font-display);
  font-size: 1.18rem;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.brand__tag {
  margin-top: 3px;
  color: var(--muted);
  font-size: 0.56rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.greeting {
  margin: 30px 0 22px;
}

.greeting__title {
  margin-top: 8px;
  font-size: clamp(2.3rem, 10vw, 3.15rem);
  line-height: 0.98;
}

.greeting__title em {
  color: var(--gold);
  font-style: italic;
}

.greeting__sub {
  max-width: 34ch;
  margin-top: 14px;
  color: var(--muted);
  font-family: var(--font-body);
  font-size: 0.93rem;
  line-height: 1.65;
}

.today-card {
  overflow: hidden;
  padding: 0;
}

.today-card__media {
  position: relative;
  aspect-ratio: 16 / 11;
  overflow: hidden;
  background: var(--surface-2);
}

.today-card__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 28%;
  transition: transform 800ms ease;
}

.today-card:hover .today-card__image {
  transform: scale(1.025);
}

.today-card__shade {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, rgba(5, 12, 26, 0.05) 0%, rgba(5, 12, 26, 0.12) 38%, rgba(5, 12, 26, 0.9) 100%),
    linear-gradient(90deg, rgba(5, 12, 26, 0.32), transparent 60%);
}

.today-card__top {
  position: absolute;
  top: 14px;
  right: 14px;
  left: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.chip--glass {
  border-color: rgba(255, 255, 255, 0.18);
  background: rgba(8, 16, 32, 0.42);
  color: #fff8e8;
  backdrop-filter: blur(10px);
}

.today-card__content {
  position: absolute;
  right: 20px;
  bottom: 18px;
  left: 20px;
  color: #fff8e8;
}

.today-card__date {
  color: rgba(255, 248, 232, 0.72);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.today-card__title {
  max-width: 16ch;
  margin-top: 6px;
  font-size: clamp(1.75rem, 7.4vw, 2.35rem);
  line-height: 1.02;
  text-wrap: balance;
}

.today-card__gospel {
  margin-top: 8px;
  color: rgba(255, 248, 232, 0.78);
  font-family: var(--font-body);
  font-size: 0.8rem;
  font-style: italic;
}

.today-card__foot {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px 18px 18px;
}

.today-card__progress {
  display: flex;
  align-items: center;
  gap: 12px;
}

.today-card__progress-text {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}

.today-card__progress-text strong {
  font-size: 0.84rem;
  font-weight: 800;
}

.today-card__progress-text span {
  color: var(--muted);
  font-size: 0.72rem;
  line-height: 1.4;
}

.today-card__cta {
  width: 100%;
}

.today-card__cta.is-locked {
  background: var(--surface-2);
  color: var(--muted);
  box-shadow: none;
}

.secondary-today {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 12px;
}

.secondary-today__item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 13px 14px;
  text-align: left;
}

.secondary-today__icon {
  display: grid;
  width: 38px;
  height: 38px;
  flex: 0 0 38px;
  place-items: center;
  border-radius: 50%;
  background: var(--gold-soft);
  color: var(--gold);
}

.secondary-today__body {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 1px;
}

.secondary-today__body strong {
  overflow: hidden;
  font-family: var(--font-display);
  font-size: 1.05rem;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.secondary-today__body > span:last-child {
  color: var(--muted);
  font-size: 0.68rem;
}

.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 9px;
  margin-top: 12px;
}

.stat {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  padding: 12px 11px;
  border-radius: 18px;
}

.stat__icon {
  display: grid;
  width: 30px;
  height: 30px;
  margin-bottom: 4px;
  place-items: center;
  border-radius: 10px;
}

.stat__icon--gold {
  background: var(--gold-soft);
  color: var(--gold);
}

.stat__icon--rose {
  background: rgba(138, 61, 76, 0.1);
  color: var(--rose);
}

.stat__icon--sage {
  background: rgba(94, 117, 100, 0.12);
  color: var(--sage);
}

.stat strong {
  font-family: var(--font-display);
  font-size: 1.35rem;
  font-weight: 600;
  line-height: 1;
}

.stat strong small {
  color: var(--muted);
  font-family: var(--font-ui);
  font-size: 0.58rem;
  font-weight: 700;
}

.stat > span:last-child {
  color: var(--muted);
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.section-head .section-title {
  margin-top: 2px;
}

.text-link {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  border: 0;
  background: transparent;
  color: var(--gold);
  font-size: 0.72rem;
  font-weight: 800;
  white-space: nowrap;
}

.next-list {
  padding: 4px;
}

.next-list :deep(.list-row + .list-row) {
  border-top: 1px solid var(--line);
  border-radius: 0;
}

.quote-card {
  position: relative;
  padding: 24px 20px 18px;
  overflow: hidden;
  background:
    linear-gradient(135deg, var(--surface) 0%, var(--surface) 62%, var(--gold-soft) 140%);
}

.quote-card__mark {
  position: absolute;
  top: -14px;
  right: 14px;
  color: var(--gold);
  font-family: var(--font-display);
  font-size: 7rem;
  line-height: 1;
  opacity: 0.14;
  pointer-events: none;
}

.quote-card__eyebrow {
  color: var(--gold);
  font-size: 0.64rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.quote-card__text {
  max-width: 30ch;
  margin-top: 10px;
  font-family: var(--font-body);
  font-size: 1.02rem;
  font-style: italic;
  line-height: 1.7;
  text-wrap: pretty;
}

.quote-card__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--line);
}

.quote-card__source {
  color: var(--muted);
  font-size: 0.68rem;
  font-weight: 700;
}

.guide-card {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 16px;
  color: #f7f1e5;
  background:
    radial-gradient(120% 100% at 0% 0%, rgba(201, 164, 92, 0.28), transparent 58%),
    linear-gradient(135deg, #132a52, #0b1b3a);
  border-color: rgba(201, 164, 92, 0.22);
}

.guide-card__icon {
  display: grid;
  width: 44px;
  height: 44px;
  flex: 0 0 44px;
  place-items: center;
  border: 1px solid rgba(201, 164, 92, 0.3);
  border-radius: 50%;
  color: var(--gold-bright);
}

.guide-card__body {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 2px;
}

.guide-card__body .eyebrow {
  color: var(--gold-bright);
}

.guide-card__body strong {
  font-family: var(--font-display);
  font-size: 1.15rem;
  font-weight: 500;
}

.guide-card__body > span:last-child {
  color: rgba(247, 241, 229, 0.66);
  font-size: 0.68rem;
  line-height: 1.4;
}

.home-footer {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-top: 28px;
  padding: 0 4px;
  color: var(--muted);
}

.home-footer p {
  font-size: 0.64rem;
  line-height: 1.5;
}

.home-footer strong {
  color: var(--text-soft);
}
</style>
