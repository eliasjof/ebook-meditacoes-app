<script setup lang="ts">
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import { ArrowRight, BookOpen, Headphones, Sparkles, Globe } from "lucide-vue-next";
import LogoMark from "../components/LogoMark.vue";
import {
  setProfile,
  setLanguage,
  totalMeditations
} from "../composables/useAppState";
import { useI18n } from "../composables/useI18n";

const router = useRouter();
const { tComputed, t } = useI18n();
const name = ref("");
const language = ref<"pt" | "it">("pt");

async function start(withName = true) {
  await setLanguage(language.value);
  setProfile({
    name: withName ? name.value.trim().slice(0, 40) : "",
    onboarded: true
  });
  router.push("/");
}
</script>

<template>
  <main class="welcome">
    <div class="welcome__art" aria-hidden="true">
      <img src="/images/cover.webp" alt="" />
      <div class="welcome__veil" />
    </div>

    <div class="welcome__content">
      <header class="welcome__brand">
        <LogoMark :size="46" />
        <div>
          <span class="welcome__brand-name">CMV Meditações</span>
          <span class="welcome__brand-tag">{{ tComputed("welcome.brand_tag") }}</span>
        </div>
      </header>

      <section class="welcome__hero">
        <p class="welcome__eyebrow">
          <Sparkles :size="13" /> {{ tComputed("welcome.season") }}
        </p>
        <h1 class="welcome__title">
          {{ tComputed("welcome.title") }}
        </h1>
        <p class="welcome__subtitle">
          {{ tComputed("welcome.subtitle") }}
        </p>
      </section>

      <section class="welcome__card">
        <div class="welcome__features">
          <span>
            <BookOpen :size="15" />
            {{ totalMeditations || 30 }} {{ tComputed("welcome.features_meetings") }}
          </span>
          <span><Headphones :size="15" /> {{ tComputed("welcome.features_audio") }}</span>
          <span><Sparkles :size="15" /> {{ tComputed("welcome.features_progress") }}</span>
        </div>

        <div class="welcome__language">
          <label for="welcome-lang" class="welcome__lang-label">
            <Globe :size="14" /> {{ tComputed("welcome.language") }}
          </label>
          <div class="welcome__lang-options">
            <button
              type="button"
              class="welcome__lang-btn"
              :class="{ 'is-active': language === 'pt' }"
              @click="language = 'pt'"
            >
              <span class="welcome__lang-flag">🇧🇷</span>
              <span>{{ tComputed("profile.language_pt") }}</span>
            </button>
            <button
              type="button"
              class="welcome__lang-btn"
              :class="{ 'is-active': language === 'it' }"
              @click="language = 'it'"
            >
              <span class="welcome__lang-flag">🇮🇹</span>
              <span>{{ tComputed("profile.language_it") }}</span>
            </button>
          </div>
        </div>

        <form class="welcome__form" @submit.prevent="start(true)">
          <label for="welcome-name">{{ tComputed("welcome.name_label") }}</label>
          <div class="welcome__input-row">
            <input
              id="welcome-name"
              v-model="name"
              class="welcome__input"
              maxlength="40"
              :placeholder="t('welcome.name_placeholder')"
              autocomplete="given-name"
            />
            <button type="submit" class="welcome__submit" :aria-label="t('welcome.start')">
              <ArrowRight :size="21" />
            </button>
          </div>
          <button type="button" class="welcome__skip" @click="start(false)">
            {{ tComputed("welcome.skip") }}
          </button>
        </form>

        <p class="welcome__note">
          {{ tComputed("welcome.note") }}
        </p>
      </section>
    </div>
  </main>
</template>

<style scoped>
.welcome {
  position: relative;
  display: flex;
  min-height: 100dvh;
  flex-direction: column;
  justify-content: flex-end;
  overflow: hidden;
  background: #071226;
  color: #f7f1e5;
}

.welcome__art {
  position: absolute;
  inset: 0;
}

.welcome__art img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 32%;
}

.welcome__veil {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, rgba(5, 12, 26, 0.45) 0%, rgba(5, 12, 26, 0.25) 28%, rgba(5, 12, 26, 0.88) 64%, #071226 100%),
    radial-gradient(80% 50% at 50% 0%, transparent 20%, rgba(5, 12, 26, 0.3) 100%);
}

.welcome__content {
  position: relative;
  z-index: 1;
  display: flex;
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  flex-direction: column;
  padding: max(22px, env(safe-area-inset-top)) 22px calc(22px + env(safe-area-inset-bottom));
}

.welcome__brand {
  display: flex;
  align-items: center;
  gap: 11px;
  margin-bottom: auto;
}

.welcome__brand > div {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.welcome__brand-name {
  font-family: var(--font-display);
  font-size: 1.25rem;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.welcome__brand-tag {
  color: rgba(247, 241, 229, 0.62);
  font-size: 0.55rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.welcome__hero {
  margin: 56px 0 24px;
}

.welcome__eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #d9b56a;
  font-size: 0.66rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.welcome__title {
  margin-top: 12px;
  font-family: var(--font-display);
  font-size: clamp(2.8rem, 13vw, 4.2rem);
  font-weight: 500;
  line-height: 0.95;
  letter-spacing: -0.02em;
  text-wrap: balance;
}

.welcome__title em {
  color: #e8c98b;
  font-style: italic;
}

.welcome__subtitle {
  max-width: 34ch;
  margin-top: 16px;
  color: rgba(247, 241, 229, 0.7);
  font-family: var(--font-body);
  font-size: 0.9rem;
  line-height: 1.65;
}

.welcome__card {
  padding: 18px;
  border: 1px solid rgba(201, 164, 92, 0.24);
  border-radius: 26px;
  background: rgba(9, 20, 40, 0.72);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.35);
  backdrop-filter: blur(18px);
}

.welcome__features {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-bottom: 15px;
}

.welcome__features span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 9px;
  border: 1px solid rgba(247, 241, 229, 0.12);
  border-radius: 999px;
  color: rgba(247, 241, 229, 0.72);
  font-size: 0.6rem;
  font-weight: 700;
}

.welcome__form {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.welcome__form label {
  color: rgba(247, 241, 229, 0.66);
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.welcome__input-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.welcome__input {
  width: 100%;
  min-height: 50px;
  padding: 0 15px;
  border: 1px solid rgba(247, 241, 229, 0.16);
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.06);
  color: #f7f1e5;
  font-family: var(--font-ui);
  font-size: 0.9rem;
  outline: none;
}

.welcome__input::placeholder {
  color: rgba(247, 241, 229, 0.38);
}

.welcome__input:focus {
  border-color: #c9a45c;
  box-shadow: 0 0 0 3px rgba(201, 164, 92, 0.16);
}

.welcome__submit {
  display: grid;
  width: 50px;
  height: 50px;
  flex: 0 0 50px;
  place-items: center;
  border: 0;
  border-radius: 15px;
  background: linear-gradient(135deg, #e8c98b, #b98d43);
  color: #1b160d;
  box-shadow: 0 10px 24px rgba(201, 164, 92, 0.25);
}

.welcome__skip {
  align-self: flex-start;
  margin-top: 2px;
  padding: 0;
  border: 0;
  background: transparent;
  color: rgba(247, 241, 229, 0.52);
  font-size: 0.68rem;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.welcome__note {
  margin-top: 13px;
  color: rgba(247, 241, 229, 0.38);
  font-size: 0.56rem;
  letter-spacing: 0.03em;
  text-align: center;
}

.welcome__language {
  margin-bottom: 16px;
}

.welcome__lang-label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: rgba(247, 241, 229, 0.66);
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin-bottom: 8px;
}

.welcome__lang-options {
  display: flex;
  gap: 8px;
}

.welcome__lang-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border: 1px solid rgba(247, 241, 229, 0.16);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.06);
  color: rgba(247, 241, 229, 0.72);
  font-size: 0.8rem;
  font-weight: 600;
  transition: all 0.2s ease;
}

.welcome__lang-btn:hover {
  border-color: rgba(247, 241, 229, 0.3);
  background: rgba(255, 255, 255, 0.1);
  color: #f7f1e5;
}

.welcome__lang-btn.is-active {
  border-color: #c9a45c;
  background: linear-gradient(135deg, rgba(201, 164, 92, 0.2), rgba(185, 141, 67, 0.2));
  color: #f0d9a4;
}

.welcome__lang-flag {
  font-size: 1.1rem;
}
</style>
