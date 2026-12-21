// A year of GitHub activity, read from the public calendar on my profile. That
// page isn't an official API, so if it ever changes shape the section just
// disappears.

const CALENDAR_URL = "https://github.com/users/thisismukesh/contributions";

export type Activity = {
  total: string;
  /** Oldest first, starting on a Sunday. Level runs from 0 (nothing) to 4. */
  days: { date: string; level: number }[];
};

export async function getGithubActivity(
  caching: RequestInit = { next: { revalidate: 300 } },
): Promise<Activity | null> {
  try {
    const res = await fetch(CALENDAR_URL, {
      signal: AbortSignal.timeout(5000),
      ...caching,
    });
    if (!res.ok) throw new Error(`calendar returned ${res.status}`);
    const html = await res.text();
    const total = html.match(/([\d,]+)\s+contributions?\s+in the last year/)?.[1];
    const days = [...html.matchAll(/data-date="([\d-]+)"[^>]*data-level="([0-4])"/g)]
      .map(([, date, level]) => ({ date, level: Number(level) }))
      .sort((a, b) => a.date.localeCompare(b.date));
    if (!total || days.length < 300) throw new Error("calendar could not be read");
    return { total, days };
  } catch (err) {
    console.error("[github-activity]", err instanceof Error ? err.message : err);
    return null;
  }
}
