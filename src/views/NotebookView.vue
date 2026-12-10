<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  Bookmark,
  ChevronRight,
  PenLine,
  Search,
  Trash2,
  X
} from "lucide-vue-next";
import LogoMark from "../components/LogoMark.vue";
import MeditationRow from "../components/MeditationRow.vue";
import ProgressRing from "../components/ProgressRing.vue";
import {
  bookmarkedEntries,
  deleteJournalEntry,
  featuredEntry,
  journalCount,
  journalEntries,
  state,
  todayEntries,
  type JournalItem
} from "../composables/useAppState";
import { getMeditations, getWeek } from "../data";
import { formatWeekdayDate } from "../utils/date";
import { useI18n } from "../composables/useI18n";
import { showToast } from "../composables/useToast";

const router = useRouter();
const { t, tComputed } = useI18n();

const search = ref("");
const searchTerm = computed(() => search.value.trim().toLowerCase());
const hasSearch = computed(() => searchTerm.value.length > 0);

const total = computed(() => getMeditations().length || 30);
const percent = computed(() =>
  total.value ? Math.round((journalCount.value / total.value) * 100) : 0
);
const wordCount = computed(
  () => journalEntries.value.filter((item) => item.entry.word).length
);
const notesCount = computed(
  () => journalEntries.value.filter((item) => item.entry.text).length
);

const filtered = computed<JournalItem[]>(() => {
  if (!hasSearch.value) return journalEntries.value;
  return journalEntries.value.filter(({ entry, meditation }) => {
    const written = [entry.word, entry.text].join(" ").toLowerCase();
    if (written.includes(searchTerm.value)) return true;
    const reading = [
      meditation.title,
      meditation.weekday,
      meditation.gospelRef,
      meditation.excerpt,
      ...meditation.sections.flatMap((section) => [
        section.title,
        section.label,
        ...section.paragraphs.map((paragraph) => paragraph.text),
        ...(section.list ?? [])
      ])
    ]
      .join(" ")
      .toLowerCase();
    return reading.includes(searchTerm.value);
  });
});

const weeks = computed(() =>
  [1, 2, 3, 4, 5]
    .map((number) => ({
      number,
      info: getWeek(number),
      items: filtered.value.filter((item) => item.meditation.week === number)
    }))
    .filter((week) => week.items.length > 0)
);

const emptyTarget = computed(() => {
  const entry = todayEntries.value[0] ?? featuredEntry.value;
  return entry
    ? { name: "meditation", params: { id: entry.id } }
    : { name: "home" };
});

function goBack() {
  if (window.history.length > 1) router.back();
  else router.push("/");
}

function formatUpdated(iso: string): string {
  const locale = state.settings.language === "it" ? "it-IT" : "pt-BR";
  return new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(iso));
}

function removeEntry(id: string) {
  if (!window.confirm(t("notebook.delete_confirm"))) return;
  deleteJournalEntry(id);
  showToast(t("notebook.deleted"), "success");
}
</script>

<template>
  <main class="page notebook">
    <header class="notebook-top">
      <button
        type="button"
        class="icon-btn"
        :aria-label="t('common.back')"
        @click="goBack"
      >
        <ArrowLeft :size="19" />
      </button>
      <span class="notebook-top__label">{{ tComputed("page.notebook") }}</span>
    </header>

    <header class="notebook-head">
      <p class="eyebrow">{{ tComputed("journal.eyebrow") }}</p>
      <h1 class="display notebook-head__title">{{ tComputed("notebook.title") }}</h1>
      <p class="notebook-head__sub">{{ tComputed("notebook.subtitle") }}</p>
    </header>

    <section class="notebook-summary card" aria-labelledby="notebook-progress">
      <ProgressRing
        :progress="total ? journalCount / total : 0"
        :size="72"
        :stroke="5"
        :label="tComputed('notebook.progress_title')"
      >
        <strong>{{ journalCount }}<small>/{{ total }}</small></strong>
      </ProgressRing>
      <div class="notebook-summary__body">
        <strong id="notebook-progress">{{ tComputed("notebook.progress_title") }}</strong>
        <span>
          {{ journalCount }} {{ t("common.out_of") }} {{ total }}
          {{ tComputed("notebook.progress_text") }} · {{ percent }}%
        </span>
        <div class="notebook-summary__chips">
          <span class="chip"><PenLine :size="12" /> {{ wordCount }} {{ t("notebook.words") }}</span>
          <span class="chip"><BookOpen :size="12" /> {{ notesCount }} {{ t("notebook.entries") }}</span>
        </div>
      </div>
    </section>

    <section
      v-if="bookmarkedEntries.length && !hasSearch"
      class="notebook-favorites"
      aria-labelledby="notebook-favorites-title"
    >
      <header class="notebook-favorites__head">
        <div>
          <p class="eyebrow">{{ tComputed("common.saved") }}</p>
          <h2 id="notebook-favorites-title" class="section-title">
            {{ tComputed("notebook.favorites") }}
          </h2>
        </div>
        <span class="chip">
          <Bookmark :size="12" /> {{ bookmarkedEntries.length }}
        </span>
      </header>
      <div class="notebook-favorites__list card">
        <MeditationRow
          v-for="entry in bookmarkedEntries"
          :key="entry.id"
          :entry="entry"
          show-week
        />
      </div>
    </section>

    <div v-if="journalCount" class="notebook-search">
      <Search :size="16" />
      <input
        v-model="search"
        class="input"
        type="search"
        :placeholder="t('notebook.search')"
        :aria-label="t('notebook.search')"
      />
      <button
        v-if="hasSearch"
        type="button"
        class="notebook-search__clear"
        :aria-label="t('notebook.clear_search')"
        @click="search = ''"
      >
        <X :size="15" />
      </button>
    </div>

    <p v-if="hasSearch" class="notebook-results">
      {{ filtered.length }}
      {{
        filtered.length === 1
          ? t("notebook.showing_one")
          : t("notebook.showing")
      }}
    </p>

    <div v-if="filtered.length" class="notebook-weeks">
      <section
        v-for="week in weeks"
        :key="week.number"
        class="notebook-week"
        :aria-labelledby="`notebook-week-${week.number}`"
      >
        <header class="notebook-week__head">
          <div>
            <p class="eyebrow">
              {{
                week.number === 5
                  ? t("journey.christmas")
                  : `${t("journey.week")} ${week.number}`
              }}
            </p>
            <h2 :id="`notebook-week-${week.number}`" class="section-title">
              {{ week.info.title }}
            </h2>
          </div>
          <span class="chip">{{ week.items.length }} {{ t("notebook.entries") }}</span>
        </header>

        <article
          v-for="item in week.items"
          :key="item.entry.meditationId"
          class="notebook-entry card"
        >
          <header class="notebook-entry__head">
            <div>
              <p class="eyebrow">{{ formatWeekdayDate(item.meditation.date) }}</p>
              <h3>{{ item.meditation.title }}</h3>
            </div>
            <button
              type="button"
              class="notebook-entry__delete"
              :aria-label="`${t('notebook.delete')}: ${item.meditation.title}`"
              :title="t('notebook.delete')"
              @click="removeEntry(item.entry.meditationId)"
            >
              <Trash2 :size="15" />
            </button>
          </header>

          <blockquote v-if="item.entry.word" class="notebook-entry__word">
            <PenLine :size="14" />
            <span>{{ item.entry.word }}</span>
          </blockquote>

          <p v-if="item.entry.text" class="notebook-entry__notes">
            {{ item.entry.text }}
          </p>

          <footer class="notebook-entry__foot">
            <span>
              {{ t("notebook.updated") }} {{ formatUpdated(item.entry.updatedAt) }}
            </span>
            <RouterLink
              :to="{ name: 'meditation', params: { id: item.meditation.id } }"
              class="notebook-entry__open"
            >
              {{ t("notebook.open") }}
              <ChevronRight :size="14" />
            </RouterLink>
          </footer>
        </article>
      </section>
    </div>

    <div v-else-if="journalCount" class="empty card">
      <Search :size="24" />
      <strong>{{ tComputed("notebook.no_results") }}</strong>
      <p>{{ tComputed("notebook.no_results_hint") }}</p>
    </div>

    <div v-else class="empty card">
      <BookMarked :size="28" />
      <strong>{{ tComputed("notebook.empty_title") }}</strong>
      <p>{{ tComputed("notebook.empty_text") }}</p>
      <RouterLink :to="emptyTarget" class="btn btn--primary">
        {{ tComputed("notebook.empty_cta") }}
      </RouterLink>
    </div>

    <footer class="notebook-footer">
      <LogoMark :size="28" muted />
      <p>{{ tComputed("home.footer") }}</p>
    </footer>
  </main>
</template>

<style scoped>
.notebook-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}

.notebook-top__label {
  color: var(--muted);
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.notebook-head {
  margin-bottom: 19px;
}

.notebook-head__title {
  margin-top: 7px;
  font-size: clamp(2.2rem, 9vw, 2.95rem);
  line-height: 1;
}

.notebook-head__sub {
  max-width: 38ch;
  margin-top: 11px;
  color: var(--muted);
  font-family: var(--font-body);
  font-size: 0.9rem;
  line-height: 1.65;
}

.notebook-summary {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 17px;
}

.notebook-summary__body {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 3px;
}

.notebook-summary__body > strong {
  font-family: var(--font-display);
  font-size: 1.15rem;
  font-weight: 600;
}

.notebook-summary__body > span {
  color: var(--muted);
  font-size: 0.68rem;
  line-height: 1.45;
}

.notebook-summary__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 5px;
}

.notebook-favorites {
  margin-top: 22px;
}

.notebook-favorites__head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
}

.notebook-favorites__head .section-title {
  margin-top: 2px;
  font-size: 1.3rem;
}

.notebook-favorites__list {
  padding: 4px;
}

.notebook-favorites__list :deep(.list-row + .list-row) {
  border-top: 1px solid var(--line);
  border-radius: 0;
}

.notebook-search {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-top: 15px;
  padding: 0 14px;
  border: 1px solid var(--line-strong);
  border-radius: 14px;
  background: var(--surface);
  color: var(--muted);
}

.notebook-search .input {
  min-height: 46px;
  padding: 0;
  border: 0;
  background: transparent;
  box-shadow: none;
  font-size: 0.85rem;
}

.notebook-search:hover,
.notebook-search:focus-within {
  border-color: var(--gold);
}

.notebook-search__clear {
  display: grid;
  width: 28px;
  height: 28px;
  flex: 0 0 28px;
  place-items: center;
  border: 0;
  border-radius: 50%;
  background: var(--surface-2);
  color: var(--muted);
}

.notebook-search__clear:hover {
  color: var(--text);
}

.notebook-results {
  margin-top: 9px;
  color: var(--muted);
  font-size: 0.68rem;
  font-weight: 600;
}

.notebook-weeks {
  margin-top: 20px;
}

.notebook-week {
  margin-top: 24px;
}

.notebook-week:first-child {
  margin-top: 0;
}

.notebook-week__head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
}

.notebook-week__head .section-title {
  margin-top: 2px;
  font-size: 1.3rem;
}

.notebook-entry {
  margin-top: 9px;
  padding: 15px;
}

.notebook-entry__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.notebook-entry__head h3 {
  margin-top: 2px;
  font-family: var(--font-display);
  font-size: 1.2rem;
  font-weight: 600;
  line-height: 1.15;
}

.notebook-entry__delete {
  display: grid;
  width: 32px;
  height: 32px;
  flex: 0 0 32px;
  place-items: center;
  border: 1px solid var(--line);
  border-radius: 50%;
  background: transparent;
  color: var(--muted);
}

.notebook-entry__delete:hover {
  border-color: rgba(138, 61, 76, 0.4);
  color: var(--rose);
}

.notebook-entry__word {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  margin-top: 11px;
  padding: 10px 12px;
  border-left: 2px solid var(--gold);
  border-radius: 0 10px 10px 0;
  background: var(--gold-soft);
  font-family: var(--font-body);
  font-size: 0.92rem;
  font-style: italic;
  line-height: 1.5;
}

.notebook-entry__word svg {
  flex: 0 0 auto;
  margin-top: 3px;
  color: var(--gold);
}

.notebook-entry__notes {
  margin-top: 10px;
  color: var(--muted);
  font-family: var(--font-body);
  font-size: 0.82rem;
  line-height: 1.6;
  white-space: pre-line;
}

.notebook-entry__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 0.6rem;
}

.notebook-entry__open {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  color: var(--gold);
  font-weight: 700;
}

.notebook-footer {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  margin-top: 30px;
  color: var(--muted);
  font-size: 0.62rem;
  line-height: 1.5;
}

.notebook-footer p {
  max-width: 40ch;
}

@media (min-width: 600px) {
  .notebook-summary {
    padding: 20px;
  }
  .notebook-entry {
    padding: 18px;
  }
}
</style>
