export const DAILY_START_DATE: string;
export const VATICAN_NEWS_PATHS: Record<"pt" | "it", string>;
export function fetchVaticanNewsDay(
  date: string,
  lang?: "pt" | "it"
): Promise<unknown | null>;
export function fetchVaticanNewsRange(
  from: string,
  to: string,
  lang?: "pt" | "it"
): Promise<unknown[]>;
export function vaticanNewsApiHandler(req: any, res: any): Promise<void>;
