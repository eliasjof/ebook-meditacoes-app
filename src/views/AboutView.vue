<script setup lang="ts">
import { computed } from "vue";
import {
  ArrowLeft,
  BookOpen,
  Check,
  ExternalLink,
  Headphones,
  Heart,
  Lock,
  Sparkles,
  Trophy
} from "lucide-vue-next";
import LogoMark from "../components/LogoMark.vue";
import { getSourceInfo } from "../data";
import { getUILanguage } from "../composables/language";
import { useI18n } from "../composables/useI18n";

const sourceInfo = computed(() => getSourceInfo());
const { tComputed, t } = useI18n();

const dailySource = computed(() => {
  const lang = getUILanguage();
  return {
    title: tComputed("journey.daily_label").value,
    subtitle: tComputed("source.daily_note").value,
    publisher: "Vatican News",
    url:
      lang === "it"
        ? "https://www.vaticannews.va/it/vangelo-del-giorno-e-parola-del-giorno.html"
        : "https://www.vaticannews.va/pt/palavra-do-dia.html"
  };
});

const features = computed(() => [
  {
    icon: BookOpen,
    title: tComputed("about.feature_meditations_title").value,
    text: tComputed("about.feature_meditations_text").value
  },
  {
    icon: Headphones,
    title: tComputed("about.feature_audio_title").value,
    text: tComputed("about.feature_audio_text").value
  },
  {
    icon: Trophy,
    title: tComputed("about.feature_progress_title").value,
    text: tComputed("about.feature_progress_text").value
  },
  {
    icon: Lock,
    title: tComputed("about.feature_privacy_title").value,
    text: tComputed("about.feature_privacy_text").value
  }
]);

function goBack() {
  if (window.history.length > 1) window.history.back();
  else window.location.assign("/");
}
</script>

<template>
  <main class="page about">
    <header class="about-top">
      <button type="button" class="icon-btn" :aria-label="t('common.back')" @click="goBack">
        <ArrowLeft :size="19" />
      </button>
      <span class="about-top__label">{{ tComputed("page.about") }}</span>
    </header>

    <header class="about-hero">
      <LogoMark :size="54" />
      <p class="eyebrow">CMV Meditações</p>
      <h1 class="display about-hero__title" v-html="tComputed('about.hero_title').value" />
      <p class="about-hero__sub">{{ tComputed("about.hero_subtitle") }}</p>
    </header>

    <section class="source-card card" aria-labelledby="source-title">
      <div class="source-card__cover">
        <img
          src="/images/cover.webp"
          :alt="t('about.cover_alt')"
          width="360"
          height="480"
          decoding="async"
        />
      </div>
      <div class="source-card__body">
        <p class="eyebrow">{{ tComputed("about.original_content") }}</p>
        <h2 id="source-title" class="display">{{ sourceInfo.title }}</h2>
        <p class="source-card__subtitle">{{ sourceInfo.subtitle }}</p>
        <p class="source-card__publisher">
          <Sparkles :size="13" />
          {{ sourceInfo.publisher }}
        </p>
        <p class="source-card__copyright">{{ sourceInfo.copyright }}</p>
        <a
          :href="sourceInfo.website"
          target="_blank"
          rel="noopener noreferrer"
          class="source-card__link"
        >
          {{ sourceInfo.website.replace("https://", "") }}
          <ExternalLink :size="13" />
        </a>
      </div>
    </section>

    <section class="source-card card mt-24" aria-labelledby="daily-source-title">
      <div class="source-card__cover">
        <img
          src="/images/christmas.webp"
          :alt="t('journey.christmas')"
          width="360"
          height="480"
          decoding="async"
        />
      </div>
      <div class="source-card__body">
        <p class="eyebrow">{{ tComputed("source.eyebrow") }}</p>
        <h2 id="daily-source-title" class="display">{{ dailySource.title }}</h2>
        <p class="source-card__subtitle">{{ dailySource.subtitle }}</p>
        <p class="source-card__publisher">
          <Sparkles :size="13" />
          {{ dailySource.publisher }}
        </p>
        <a
          :href="dailySource.url"
          target="_blank"
          rel="noopener noreferrer"
          class="source-card__link"
        >
          {{ dailySource.url.replace("https://", "") }}
          <ExternalLink :size="13" />
        </a>
      </div>
    </section>

    <section class="features-section mt-24" aria-labelledby="features-title">
      <div class="section-head">
        <div>
          <p class="eyebrow">{{ tComputed("about.what_you_find") }}</p>
          <h2 id="features-title" class="section-title">{{ tComputed("about.made_to_pray") }}</h2>
        </div>
      </div>

      <div class="features">
        <article v-for="feature in features" :key="feature.title" class="feature card">
          <span class="feature__icon">
            <component :is="feature.icon" :size="19" />
          </span>
          <div>
            <strong>{{ feature.title }}</strong>
            <p>{{ feature.text }}</p>
          </div>
        </article>
      </div>
    </section>

    <section class="privacy-card card mt-24">
      <span class="privacy-card__icon"><Lock :size="20" /></span>
      <div>
        <h2 class="display">{{ tComputed("about.your_privacy") }}</h2>
        <p>{{ tComputed("about.privacy_description") }}</p>
        <ul>
          <li><Check :size="13" /> {{ tComputed("about.no_registration") }}</li>
          <li><Check :size="13" /> {{ tComputed("about.no_ads_trackers") }}</li>
          <li><Check :size="13" /> {{ tComputed("about.works_offline") }}</li>
        </ul>
      </div>
    </section>

    <section class="credits-card card mt-24">
      <div class="section-head">
        <div>
          <p class="eyebrow">{{ tComputed("about.credits") }}</p>
          <h2 class="section-title">{{ tComputed("about.art_content") }}</h2>
        </div>
        <Heart :size="18" class="credits-card__heart" />
      </div>
      <p>
        {{ tComputed("about.credits_art_text") }}
      </p>
      <p>
        {{ tComputed("about.credits_content_text") }}
      </p>
      <p class="credits-card__note">
        {{ tComputed("about.credits_note") }}
      </p>
    </section>

    <RouterLink to="/guia" class="about-link card">
      <span class="about-link__icon"><BookOpen :size="19" /></span>
      <span class="about-link__body">
        <strong>{{ tComputed("guide.title") }}</strong>
        <span>{{ tComputed("about.guide_hint") }}</span>
      </span>
      <span aria-hidden="true">→</span>
    </RouterLink>

    <footer class="about-footer">
      <LogoMark :size="28" muted />
      <p>
        CMV Meditações · {{ tComputed("about.version") }} 1.0.0<br />
        <span v-html="tComputed('about.footer').value"></span>
      </p>
    </footer>
  </main>
</template>

<style scoped>
.about-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}

.about-top__label {
  color: var(--muted);
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.about-hero {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.about-hero .eyebrow {
  margin-top: 14px;
}

.about-hero__title {
  margin-top: 8px;
  font-size: clamp(2.15rem, 9vw, 3rem);
  line-height: 0.98;
}

.about-hero__title em {
  color: var(--gold);
  font-style: italic;
}

.about-hero__sub {
  max-width: 34ch;
  margin-top: 12px;
  color: var(--muted);
  font-family: var(--font-body);
  font-size: 0.88rem;
  line-height: 1.65;
}

.source-card {
  display: flex;
  gap: 0;
  margin-top: 22px;
  overflow: hidden;
  padding: 0;
}

.source-card__cover {
  position: relative;
  width: 38%;
  flex: 0 0 38%;
  min-height: 190px;
  background: var(--surface-2);
}

.source-card__cover img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.source-card__body {
  flex: 1;
  padding: 16px;
}

.source-card__body h2 {
  margin-top: 3px;
  font-size: 1.5rem;
  line-height: 1.02;
}

.source-card__subtitle {
  margin-top: 5px;
  color: var(--muted);
  font-family: var(--font-body);
  font-size: 0.72rem;
  font-style: italic;
  line-height: 1.45;
}

.source-card__publisher {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 10px;
  color: var(--gold);
  font-size: 0.64rem;
  font-weight: 800;
}

.source-card__copyright {
  margin-top: 2px;
  color: var(--muted);
  font-size: 0.58rem;
}

.source-card__link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-top: 10px;
  color: var(--text-soft);
  font-size: 0.64rem;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 3px;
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

.features {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.feature {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px;
  border-radius: 18px;
}

.feature__icon {
  display: grid;
  width: 40px;
  height: 40px;
  flex: 0 0 40px;
  place-items: center;
  border-radius: 12px;
  background: var(--gold-soft);
  color: var(--gold);
}

.feature strong {
  font-size: 0.8rem;
  font-weight: 800;
}

.feature p {
  margin-top: 2px;
  color: var(--muted);
  font-size: 0.68rem;
  line-height: 1.5;
}

.privacy-card {
  display: flex;
  align-items: flex-start;
  gap: 13px;
  padding: 18px;
}

.privacy-card__icon {
  display: grid;
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
  place-items: center;
  border-radius: 13px;
  background: rgba(94, 117, 100, 0.14);
  color: var(--sage);
}

.privacy-card h2 {
  font-size: 1.4rem;
  line-height: 1.05;
}

.privacy-card p {
  margin-top: 6px;
  color: var(--muted);
  font-size: 0.74rem;
  line-height: 1.6;
}

.privacy-card ul {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-top: 10px;
  list-style: none;
}

.privacy-card li {
  display: flex;
  align-items: center;
  gap: 5px;
  color: var(--text-soft);
  font-size: 0.68rem;
  font-weight: 600;
}

.privacy-card li svg {
  color: var(--sage);
}

.credits-card {
  padding: 18px;
}

.credits-card__heart {
  color: var(--rose);
}

.credits-card > p {
  margin-top: 8px;
  color: var(--text-soft);
  font-family: var(--font-body);
  font-size: 0.76rem;
  line-height: 1.65;
}

.credits-card__note {
  padding-top: 8px;
  border-top: 1px solid var(--line);
  color: var(--muted) !important;
  font-size: 0.68rem !important;
}

.about-link {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 24px;
  padding: 14px;
  color: var(--text);
}

.about-link__icon {
  display: grid;
  width: 40px;
  height: 40px;
  flex: 0 0 40px;
  place-items: center;
  border-radius: 12px;
  background: var(--gold-soft);
  color: var(--gold);
}

.about-link__body {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 1px;
}

.about-link__body strong {
  font-size: 0.8rem;
  font-weight: 800;
}

.about-link__body span {
  color: var(--muted);
  font-size: 0.64rem;
}

.about-footer {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  margin-top: 28px;
  padding: 0 4px;
  color: var(--muted);
}

.about-footer p {
  font-size: 0.62rem;
  line-height: 1.55;
}
</style>
