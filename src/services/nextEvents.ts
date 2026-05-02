export type NextEventItem = {
  companyId: string;
  title: string;
  period: string;
  kind: string;
  date: string;
  time: string | null;
  timezone: string | null;
  sourceType: string;
  sourceUrl: string | null;
  /** Prefer this for “open official” in the app (IR hub or event-specific URL). */
  officialUrl?: string | null;
};

export type NextEventsPayload = {
  generatedAt: string;
  items: NextEventItem[];
};

export async function loadNextEvents(): Promise<NextEventsPayload> {
  const res = await fetch("/ingest/next-events.json");
  if (!res.ok) {
    throw new Error("next-events feed not found, run npm run sync:next-events");
  }
  return (await res.json()) as NextEventsPayload;
}
