// The footer's "Updated" date: the last commit on GitHub that changed the site
// itself. Commits that only touch other files (README, .gitignore, scripts…)
// don't count, and neither does anything uncommitted or unpushed.

const COMMITS_URL = "https://api.github.com/repos/thisismukesh/portfolio/commits";

/** What counts as website code. GitHub takes one path per request. */
const SITE_PATHS = [
  "src",
  "public",
  "package.json",
  "next.config.mjs",
  "postcss.config.mjs",
  "sanity.config.ts",
];

// On Vercel, look back from the deployed commit, so the date always describes
// the code being served. That answer never changes, so it is cached for good.
// Elsewhere, look at the default branch and check again every hour.
const DEPLOYED_SHA = process.env.VERCEL_GIT_COMMIT_SHA;

async function lastCommitTo(path: string): Promise<number> {
  const query = new URLSearchParams({ path, per_page: "1" });
  if (DEPLOYED_SHA) query.set("sha", DEPLOYED_SHA);
  const res = await fetch(`${COMMITS_URL}?${query}`, {
    headers: { Accept: "application/vnd.github+json" },
    signal: AbortSignal.timeout(5000),
    next: { revalidate: DEPLOYED_SHA ? false : 3600 },
  });
  if (!res.ok) throw new Error(`commits request for ${path} returned ${res.status}`);
  const [latest] = (await res.json()) as { commit: { committer: { date: string } } }[];
  return latest ? Date.parse(latest.commit.committer.date) : 0;
}

/** e.g. "Dec 14, 2026", or null if GitHub can't be reached. */
export async function getLastUpdated(): Promise<string | null> {
  try {
    const latest = Math.max(...(await Promise.all(SITE_PATHS.map(lastCommitTo))));
    if (!latest) return null;
    return new Date(latest).toLocaleDateString("en-US", {
      dateStyle: "medium",
      timeZone: "America/Los_Angeles",
    });
  } catch (err) {
    console.error("[last-updated]", err instanceof Error ? err.message : err);
    return null;
  }
}
