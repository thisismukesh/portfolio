// A fresh shuffle of my liked songs for the player in the hero. The list itself
// is cached in lib/spotify.ts, so visits don't each cost a Spotify request.
import { NextResponse } from "next/server";
import { getShuffledLikedSongs } from "@/lib/spotify";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    { songs: await getShuffledLikedSongs(40) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
