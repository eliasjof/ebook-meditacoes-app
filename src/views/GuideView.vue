<script setup lang="ts">
import { computed, ref } from "vue";
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  Clock,
  Compass,
  Heart,
  Lightbulb,
  Sparkles
} from "lucide-vue-next";
import LogoMark from "../components/LogoMark.vue";
import { getMethodIntro, getMethodSteps, getReadingTips } from "../data/guide";
import { uiLanguage } from "../composables/language";
import { useI18n } from "../composables/useI18n";

const { tComputed, t } = useI18n();
const intro = computed(() => getMethodIntro(uiLanguage.value));
const steps = computed(() => getMethodSteps(uiLanguage.value));
const tips = computed(() => getReadingTips(uiLanguage.value));

const openStep = ref<number | null>(1);

function toggleStep(number: number) {
  openStep.value = openStep.value === number ? null : number;
}

function goBack() {
  if (window.history.length > 1) window.history.back();
  else window.location.assign("/");
}
</script>

<template>
  <main class="page guide">
    <header class="guide-top">
      <button type="button" class="icon-btn" :aria-label="t('common.back')" @click="goBack">
        <ArrowLeft :size="19" />
      </button>
      <span class="guide-top__label">{{ tComputed("guide.method_label") }}</span>
    </header>

    <header class="guide-hero">
      <p class="eyebrow"><Sparkles :size="12" /> {{ tComputed("guide.ignatius") }}</p>
      <h1 class="display guide-hero__title" v-html="tComputed('guide.hero_title').value"></h1>
      <p class="guide-hero__sub">
        {{ tComputed("guide.hero_sub") }}
      </p>
      <div class="guide-hero__chips">
        <span><Clock :size="13" /> {{ tComputed("guide.time") }}</span>
        <span><Compass :size="13" /> {{ tComputed("guide.ten_steps_chip") }}</span>
        <span><Heart :size="13" /> {{ tComputed("guide.silence") }}</span>
      </div>
    </header>

    <section class="guide-intro card">
      <span class="guide-intro__icon"><BookOpen :size="20" /></span>
      <div>
        <p v-for="(paragraph, index) in intro" :key="index">
          {{ paragraph }}
        </p>
      </div>
    </section>

    <section class="steps-section mt-24" aria-labelledby="steps-title">
      <div class="section-head">
        <div>
          <p class="eyebrow">{{ tComputed("guide.step_by_step") }}</p>
          <h2 id="steps-title" class="section-title">{{ tComputed("guide.the_ten_steps") }}</h2>
        </div>
        <span class="chip chip--gold">{{ tComputed("guide.ignatius_short") }}</span>
      </div>

      <div class="steps card">
        <article
          v-for="step in steps"
          :key="step.number"
          class="step"
          :class="{ 'is-open': openStep === step.number }"
        >
          <button
            type="button"
            class="step__head"
            :aria-expanded="openStep === step.number"
            @click="toggleStep(step.number)"
          >
            <span class="step__number">{{ step.number }}</span>
            <span class="step__titles">
              <span class="step__title">{{ step.title }}</span>
              <span v-if="step.italian" class="step__italian">{{ step.italian }}</span>
            </span>
            <ChevronDown :size="18" class="step__chevron" aria-hidden="true" />
          </button>
          <Transition name="step-body">
            <div v-if="openStep === step.number" class="step__body">
              <p>{{ step.text }}</p>
            </div>
          </Transition>
        </article>
      </div>
    </section>

    <section class="tips-section mt-24" aria-labelledby="tips-title">
      <div class="section-head">
        <div>
          <p class="eyebrow">{{ tComputed("guide.tips_eyebrow") }}</p>
          <h2 id="tips-title" class="section-title">{{ tComputed("guide.tips_title") }}</h2>
        </div>
        <span class="section-head__icon"><Lightbulb :size="18" /></span>
      </div>

      <div class="tips-grid">
        <article v-for="tip in tips" :key="tip.title" class="tip card">
          <strong>{{ tip.title }}</strong>
          <p>{{ tip.text }}</p>
        </article>
      </div>
    </section>

    <RouterLink to="/" class="guide-cta card">
      <span class="guide-cta__icon"><BookOpen :size="20" /></span>
      <span class="guide-cta__body">
        <span class="eyebrow">{{ tComputed("guide.ready") }}</span>
        <strong>{{ tComputed("guide.back_today") }}</strong>
        <span>{{ tComputed("guide.breathe") }}</span>
      </span>
      <span class="guide-cta__arrow" aria-hidden="true">→</span>
    </RouterLink>

    <footer class="guide-footer">
      <LogoMark :size="26" muted />
      <p>
        {{ tComputed("guide.footer") }}
      </p>
    </footer>
  </main>
</template>

<style scoped>
.guide-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}

.guide-top__label {
  color: var(--muted);
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.guide-hero .eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.guide-hero__title {
  margin-top: 9px;
  font-size: clamp(2.3rem, 10vw, 3.2rem);
  line-height: 0.98;
}

.guide-hero__title em {
  color: var(--gold);
  font-style: italic;
}

.guide-hero__sub {
  max-width: 36ch;
  margin-top: 14px;
  color: var(--muted);
  font-family: var(--font-body);
  font-size: 0.9rem;
  line-height: 1.65;
}

.guide-hero__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 16px;
}

.guide-hero__chips span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 9px;
  border: 1px solid var(--line);
  border-radius: 999px;
  color: var(--muted);
  font-size: 0.6rem;
  font-weight: 700;
}

.guide-intro {
  display: flex;
  align-items: flex-start;
  gap: 13px;
  margin-top: 22px;
  padding: 18px;
}

.guide-intro__icon {
  display: grid;
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
  place-items: center;
  border-radius: 13px;
  background: var(--gold-soft);
  color: var(--gold);
}

.guide-intro p {
  color: var(--text-soft);
  font-family: var(--font-body);
  font-size: 0.82rem;
  line-height: 1.7;
}

.guide-intro p + p {
  margin-top: 10px;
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

.section-head__icon {
  display: grid;
  width: 38px;
  height: 38px;
  place-items: center;
  border-radius: 12px;
  background: var(--gold-soft);
  color: var(--gold);
}

.steps {
  padding: 4px;
}

.step + .step {
  border-top: 1px solid var(--line);
}

.step__head {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 13px 12px;
  border: 0;
  border-radius: 14px;
  background: transparent;
  text-align: left;
}

.step__head:hover {
  background: var(--surface-2);
}

.step__number {
  display: grid;
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
  place-items: center;
  border: 1px solid rgba(201, 164, 92, 0.35);
  border-radius: 50%;
  background: var(--gold-soft);
  color: var(--gold);
  font-family: var(--font-display);
  font-size: 1rem;
  font-weight: 600;
}

.step__titles {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 1px;
}

.step__title {
  font-size: 0.82rem;
  font-weight: 800;
  line-height: 1.25;
}

.step__italian {
  color: var(--muted);
  font-family: var(--font-body);
  font-size: 0.64rem;
  font-style: italic;
}

.step__chevron {
  flex: 0 0 auto;
  color: var(--muted);
  transition: transform 200ms ease;
}

.step.is-open .step__chevron {
  transform: rotate(180deg);
}

.step.is-open .step__number {
  border-color: transparent;
  background: var(--gold);
  color: #1b160d;
}

.step__body {
  padding: 0 12px 15px 58px;
}

.step__body p {
  color: var(--text-soft);
  font-family: var(--font-body);
  font-size: 0.82rem;
  line-height: 1.7;
}

.tips-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 9px;
}

.tip {
  padding: 14px;
  border-radius: 18px;
}

.tip strong {
  font-size: 0.76rem;
  font-weight: 800;
}

.tip p {
  margin-top: 4px;
  color: var(--muted);
  font-size: 0.68rem;
  line-height: 1.5;
}

.guide-cta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 24px;
  padding: 16px;
  color: #f7f1e5;
  background:
    radial-gradient(120% 100% at 0% 0%, rgba(201, 164, 92, 0.26), transparent 58%),
    linear-gradient(135deg, #132a52, #0b1b3a);
  border-color: rgba(201, 164, 92, 0.22);
}

.guide-cta__icon {
  display: grid;
  width: 44px;
  height: 44px;
  flex: 0 0 44px;
  place-items: center;
  border: 1px solid rgba(201, 164, 92, 0.3);
  border-radius: 50%;
  color: #f0d9a4;
}

.guide-cta__body {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 1px;
}

.guide-cta__body .eyebrow {
  color: #f0d9a4;
}

.guide-cta__body strong {
  font-family: var(--font-display);
  font-size: 1.12rem;
  font-weight: 500;
}

.guide-cta__body > span:last-child {
  color: rgba(247, 241, 229, 0.62);
  font-size: 0.64rem;
}

.guide-cta__arrow {
  color: #f0d9a4;
  font-size: 1.2rem;
}

.guide-footer {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  margin-top: 28px;
  padding: 0 4px;
  color: var(--muted);
}

.guide-footer p {
  font-size: 0.62rem;
  line-height: 1.5;
}

.step-body-enter-active,
.step-body-leave-active {
  transition:
    opacity 180ms ease,
    transform 180ms ease;
}

.step-body-enter-from,
.step-body-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
