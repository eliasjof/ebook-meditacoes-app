import { ref } from "vue";
import type { Language } from "../types";

// Shared UI language, kept in sync with the persisted app settings.
// This small module also allows date/formatting helpers to react to the
// selected language without importing the whole application state.
export const uiLanguage = ref<Language>("pt");

export function getUILanguage(): Language {
  return uiLanguage.value;
}

export function setUILanguage(language: Language): void {
  uiLanguage.value = language;
  if (typeof document !== "undefined") {
    document.documentElement.lang = language === "pt" ? "pt-BR" : "it";
  }
}
