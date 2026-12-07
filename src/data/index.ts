import raw from "./meditations.json";
import type {
  Meditation,
  MeditationSection,
  Paragraph,
  SourceInfo,
  WeekInfo
} from "../types";

interface RawSection {
  number: number;
  slug: string;
  title: string;
  label: string;
  paragraphs: Array<string | Paragraph>;
  list?: string[];
}

interface RawDay extends Omit<Meditation, "sections"> {
  sections: RawSection[];
}

interface RawData {
  source: SourceInfo;
  weeks: WeekInfo[];
  days: RawDay[];
}

const data = raw as unknown as RawData;

function normalizeSection(section: RawSection): MeditationSection {
  return {
    ...section,
    paragraphs: section.paragraphs.map((paragraph) =>
      typeof paragraph === "string"
        ? { kind: "text", text: paragraph }
        : paragraph
    )
  };
}

export const source: SourceInfo = data.source;
export const weeks: WeekInfo[] = data.weeks;
export const meditations: Meditation[] = data.days.map((day) => ({
  ...day,
  sections: day.sections.map(normalizeSection)
}));

export const meditationsById = new Map(
  meditations.map((meditation) => [meditation.id, meditation])
);

export const meditationsByWeek = weeks.map((week) => ({
  ...week,
  days: meditations.filter((meditation) => meditation.week === week.number)
}));

export const TOTAL_MEDITATIONS = meditations.length;

export function getWeek(weekNumber: number): WeekInfo {
  return weeks.find((week) => week.number === weekNumber) ?? weeks[0];
}

export function getMeditation(id: string): Meditation | undefined {
  return meditationsById.get(id);
}

export function getNextMeditation(id: string): Meditation | undefined {
  const index = meditations.findIndex((meditation) => meditation.id === id);
  if (index === -1) return undefined;
  return meditations[index + 1];
}

export function getPreviousMeditation(id: string): Meditation | undefined {
  const index = meditations.findIndex((meditation) => meditation.id === id);
  if (index <= 0) return undefined;
  return meditations[index - 1];
}

export function weekDays(weekNumber: number): Meditation[] {
  return meditations.filter((meditation) => meditation.week === weekNumber);
}
