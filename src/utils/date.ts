import { getUILanguage } from "../composables/language";
import type { Language } from "../types";

const MONTHS: Record<Language, string[]> = {
  pt: [
    "janeiro", "fevereiro", "março", "abril", "maio", "junho",
    "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"
  ],
  it: [
    "gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno",
    "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"
  ]
};

export function localISODate(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function monthDay(iso: string): string {
  return iso.slice(5);
}

export function parseLocalDate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function addDays(iso: string, amount: number): string {
  const date = parseLocalDate(iso);
  date.setDate(date.getDate() + amount);
  return localISODate(date);
}

export function daysBetween(fromISO: string, toISO: string): number {
  const from = parseLocalDate(fromISO);
  const to = parseLocalDate(toISO);
  return Math.round((to.getTime() - from.getTime()) / 86_400_000);
}

export function formatLongDate(iso: string, lang: Language = getUILanguage()): string {
  const date = parseLocalDate(iso);
  const month = MONTHS[lang][date.getMonth()];
  return lang === "it"
    ? `${date.getDate()} ${month} ${date.getFullYear()}`
    : `${date.getDate()} de ${month} de ${date.getFullYear()}`;
}

export function formatShortDate(iso: string, lang: Language = getUILanguage()): string {
  const date = parseLocalDate(iso);
  const month = MONTHS[lang][date.getMonth()];
  return lang === "it"
    ? `${date.getDate()} ${month}`
    : `${date.getDate()} de ${month}`;
}

export function formatWeekdayDate(iso: string, lang: Language = getUILanguage()): string {
  const date = parseLocalDate(iso);
  const weekday = new Intl.DateTimeFormat(lang === "it" ? "it-IT" : "pt-BR", {
    weekday: "long"
  }).format(date);
  return `${weekday.charAt(0).toUpperCase() + weekday.slice(1)}, ${formatShortDate(iso, lang)}`;
}

export function greeting(date = new Date(), lang: Language = getUILanguage()): string {
  const hour = date.getHours();
  if (lang === "it") {
    if (hour < 6) return "Buona notte";
    if (hour < 12) return "Buongiorno";
    if (hour < 18) return "Buon pomeriggio";
    return "Buonasera";
  }
  if (hour < 6) return "Boa madrugada";
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

export function relativeDay(targetISO: string, todayISO = localISODate()): string {
  const diff = daysBetween(todayISO, targetISO);
  const lang = getUILanguage();
  if (lang === "it") {
    if (diff === 0) return "oggi";
    if (diff === 1) return "domani";
    if (diff === -1) return "ieri";
    if (diff > 1) return `tra ${diff} giorni`;
    return `${Math.abs(diff)} giorni fa`;
  }
  if (diff === 0) return "hoje";
  if (diff === 1) return "amanhã";
  if (diff === -1) return "ontem";
  if (diff > 1) return `em ${diff} dias`;
  return `há ${Math.abs(diff)} dias`;
}

export function isSameMonthDay(iso: string, reference = new Date()): boolean {
  return monthDay(iso) === monthDay(localISODate(reference));
}

export function timeOfDay(date = new Date()): "morning" | "afternoon" | "evening" | "night" {
  const hour = date.getHours();
  if (hour < 6) return "night";
  if (hour < 12) return "morning";
  if (hour < 18) return "afternoon";
  if (hour < 22) return "evening";
  return "night";
}
