<script setup lang="ts">
import { computed } from "vue";
import { Check, Quote, Square, Volume2 } from "lucide-vue-next";
import type { Meditation, MeditationSection } from "../types";
import { useSpeech } from "../composables/useSpeech";
import { useI18n } from "../composables/useI18n";

const props = defineProps<{
  section: MeditationSection;
  entry: Meditation;
  gospelRef?: string;
}>();

const { t } = useI18n();
const { active, playing, currentChunk, startSpeech, stopSpeech, buildSpeechChunks } =
  useSpeech();

const isGospel = computed(
  () => props.section.slug === "gospel" || props.section.slug.startsWith("gospel-")
);
const isMeditation = computed(
  () => props.section.slug === "meditation" || props.section.slug === "commentary"
);
const isProposal = computed(() => props.section.slug === "resolution");
const isPrayer = computed(
  () =>
    props.section.slug === "preparation" ||
    props.section.slug === "closing_prayer" ||
    props.section.slug === "missionary_intention"
);

const allChunks = computed(() => buildSpeechChunks(props.entry));

const isOfficialForSection = computed(
  () =>
    Boolean(
      currentChunk.value?.official &&
        currentChunk.value.covers?.includes(props.section.slug)
    )
);

const isThisSectionPlaying = computed(
  () =>
    active.value &&
    playing.value &&
    (currentChunk.value?.sectionSlug === props.section.slug ||
      isOfficialForSection.value)
);

const sectionChunks = computed(() => {
  const direct = allChunks.value.filter(
    (chunk) => chunk.sectionSlug === props.section.slug
  );
  if (direct.length) return direct;
  const official = allChunks.value.find(
    (chunk) =>
      Boolean(chunk.official && chunk.covers?.includes(props.section.slug))
  );
  if (!official) return [];
  return [
    {
      ...official,
      fallback: official.fallback?.filter(
        (chunk) => chunk.sectionSlug === props.section.slug
      )
    }
  ];
});

function toggleSectionAudio() {
  if (isThisSectionPlaying.value) {
    stopSpeech();
    return;
  }
  const chunks = sectionChunks.value;
  if (!chunks.length) return;
  startSpeech(chunks, { dayId: props.entry.id });
}
</script>

<template>
  <section
    :id="`section-${section.slug}`"
    class="reading-section"
    :class="`reading-section--${section.slug}`"
    :aria-labelledby="`heading-${section.slug}`"
  >
    <header class="reading-section__head">
      <span class="reading-section__number">{{ section.number }}</span>
      <div class="reading-section__titles">
        <h2 :id="`heading-${section.slug}`" class="reading-section__label">
          {{ section.label }}
        </h2>
      </div>
      <span v-if="isGospel && gospelRef" class="chip chip--gold reading-section__ref">
        {{ gospelRef }}
      </span>
      <button
        type="button"
        class="section-audio"
        :class="{ 'is-playing': isThisSectionPlaying }"
        :aria-label="isThisSectionPlaying ? t('section.stop') : t('section.listen')"
        @click="toggleSectionAudio"
      >
        <Square v-if="isThisSectionPlaying" :size="11" fill="currentColor" />
        <Volume2 v-else :size="15" />
      </button>
    </header>

    <div v-if="isGospel" class="gospel-card">
      <Quote :size="26" class="gospel-card__quote" aria-hidden="true" />
      <p
        v-for="(paragraph, index) in section.paragraphs"
        :key="`g-${index}`"
        class="gospel-card__text"
        :class="{ 'gospel-card__text--first': index === 0 }"
      >
        {{ paragraph.text }}
      </p>
    </div>

    <div v-else-if="isMeditation" class="meditation-content">
      <template v-for="(paragraph, index) in section.paragraphs" :key="`m-${index}`">
        <blockquote
          v-if="paragraph.kind === 'quote'"
          class="meditation-quote"
        >
          {{ paragraph.text }}
        </blockquote>
        <p
          v-else
          class="reading-p"
          :class="{
            'reading-p--reflection': paragraph.kind === 'reflection',
            'reading-p--first': index === 0
          }"
        >
          {{ paragraph.text }}
        </p>
      </template>
    </div>

    <div v-else-if="isProposal" class="proposal-content">
      <p
        v-for="(paragraph, index) in section.paragraphs"
        :key="`p-${index}`"
        class="reading-p"
        :class="{ 'reading-p--first': index === 0 }"
      >
        {{ paragraph.text }}
      </p>
      <ul v-if="section.list?.length" class="proposal-list">
        <li v-for="(item, index) in section.list" :key="`i-${index}`">
          <span class="proposal-list__check"><Check :size="12" /></span>
          <span>{{ item }}</span>
        </li>
      </ul>
    </div>

    <div v-else :class="{ 'prayer-card': isPrayer }">
      <p
        v-for="(paragraph, index) in section.paragraphs"
        :key="`t-${index}`"
        class="reading-p"
        :class="{
          'reading-p--first': index === 0,
          'reading-p--ave': paragraph.text.toLowerCase().startsWith('prega un') ||
            paragraph.text.toLowerCase().startsWith('prega uma')
        }"
      >
        {{ paragraph.text }}
      </p>
    </div>
  </section>
</template>

<style scoped>
.reading-section {
  padding: 26px 0 4px;
  scroll-margin-top: 118px;
}

.reading-section + .reading-section {
  border-top: 1px solid var(--line);
}

.reading-section__head {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  margin-bottom: 15px;
}

.reading-section__number {
  display: grid;
  width: 30px;
  height: 30px;
  flex: 0 0 30px;
  margin-top: 1px;
  place-items: center;
  border: 1px solid rgba(201, 164, 92, 0.35);
  border-radius: 50%;
  background: var(--gold-soft);
  color: var(--gold);
  font-family: var(--font-display);
  font-size: 0.9rem;
  font-weight: 600;
}

.reading-section__titles {
  min-width: 0;
  flex: 1;
}

.reading-section__label {
  font-family: var(--font-display);
  font-size: 1.38rem;
  font-weight: 600;
  line-height: 1.08;
}

.reading-section__italian {
  margin-top: 2px;
  color: var(--muted);
  font-family: var(--font-body);
  font-size: 0.7rem;
  font-style: italic;
}

.reading-section__ref {
  margin-top: 2px;
  max-width: 44%;
  overflow: hidden;
  text-overflow: ellipsis;
}

.section-audio {
  display: grid;
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
  place-items: center;
  border: 1px solid rgba(201, 164, 92, 0.35);
  border-radius: 50%;
  background: var(--gold-soft);
  color: var(--gold);
  transition: background 180ms ease, color 180ms ease;
}

.section-audio.is-playing {
  border-color: transparent;
  background: var(--gold);
  color: #1b160d;
}

.reading-p {
  margin-top: 0.95em;
  color: var(--text-soft);
  font-family: var(--font-body);
  font-size: var(--reading-size);
  line-height: 1.8;
  text-wrap: pretty;
}

.reading-p--first {
  margin-top: 0;
}

.reading-p--first:not(.reading-p--reflection)::first-letter {
  float: left;
  margin: 0.08em 0.08em 0 0;
  color: var(--gold);
  font-family: var(--font-display);
  font-size: 3.25em;
  font-weight: 600;
  line-height: 0.78;
}

.reading-p--reflection {
  color: var(--text);
  font-size: calc(var(--reading-size) * 0.97);
}

.reading-p--ave {
  margin-top: 1.1em;
  padding: 11px 14px;
  border-left: 2px solid var(--gold);
  background: var(--gold-soft);
  color: var(--text);
  font-family: var(--font-ui);
  font-size: calc(var(--reading-size) * 0.78);
  font-weight: 700;
  line-height: 1.5;
}

.gospel-card {
  position: relative;
  padding: 22px 20px 20px;
  border: 1px solid rgba(201, 164, 92, 0.28);
  border-radius: 22px;
  background:
    radial-gradient(130% 90% at 100% 0%, var(--gold-soft), transparent 55%),
    var(--surface);
}

.gospel-card__quote {
  position: absolute;
  top: 14px;
  right: 16px;
  color: var(--gold);
  opacity: 0.35;
}

.gospel-card__text {
  color: var(--text);
  font-family: var(--font-body);
  font-size: calc(var(--reading-size) * 1.02);
  line-height: 1.8;
  text-wrap: pretty;
}

.gospel-card__text--first::first-letter {
  float: left;
  margin: 0.08em 0.08em 0 0;
  color: var(--gold);
  font-family: var(--font-display);
  font-size: 3.1em;
  font-weight: 600;
  line-height: 0.78;
}

.meditation-quote {
  position: relative;
  margin: 18px 0 8px;
  padding: 2px 0 2px 16px;
  border-left: 2px solid var(--gold);
  color: var(--text);
  font-family: var(--font-body);
  font-size: calc(var(--reading-size) * 1.02);
  font-style: italic;
  line-height: 1.65;
}

.meditation-quote:first-child {
  margin-top: 0;
}

.prayer-card {
  padding: 18px 18px 20px;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: var(--surface-2);
}

.prayer-card .reading-p {
  color: var(--text);
  font-size: calc(var(--reading-size) * 0.98);
}

.proposal-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 15px;
  list-style: none;
}

.proposal-list li {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 11px 13px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--surface-2);
  color: var(--text-soft);
  font-family: var(--font-body);
  font-size: calc(var(--reading-size) * 0.88);
  line-height: 1.55;
}

.proposal-list__check {
  display: grid;
  width: 20px;
  height: 20px;
  flex: 0 0 20px;
  margin-top: 1px;
  place-items: center;
  border-radius: 50%;
  background: var(--gold-soft);
  color: var(--gold);
}
</style>
