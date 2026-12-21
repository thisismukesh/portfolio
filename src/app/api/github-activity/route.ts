// The latest contributions, for the chart to refresh itself with. Vercel keeps
// each answer for a minute, so GitHub is asked at most that often however many
// people are looking.
import { NextResponse } from "next/server";
import { getGithubActivity } from "@/lib/github-activity";

export const dynamic = "force-dynamic";

export async function GET() {
  const activity = await getGithubActivity({ cache: "no-store" });
  if (!activity) {
    return NextResponse.json(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  return NextResponse.json(activity, {
    headers: { "Cache-Control": "public, max-age=0, s-maxage=60" },
  });
}
