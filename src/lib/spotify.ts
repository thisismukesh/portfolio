// Server-side Spotify client for the player in the hero.
//
// Env (Vercel project settings, and .env.local for local dev):
//   SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET  — from the Spotify dashboard
//   SPOTIFY_REFRESH_TOKEN                     — from `npm run spotify:auth`
//
// Spotify refresh tokens die 180 days after you authorize, and refreshing does
// not extend that. When the log says `invalid_grant`, run `npm run spotify:auth`
// again and update the token in Vercel.

import { unstable_cache } from "next/cache";

const TOKEN_URL = "https://accounts.spotify.com/api/token";
const LIKED_URL = "https://api.spotify.com/v1/me/tracks";

export type Song = {
  title: string;
  artist: string;
  albumArt: string | null;
  url: string;
  durationMs: number;
};

type LikedPage = {
  total: number;
  items: {
    track: {
      name: string;
      duration_ms: number;
      external_urls: { spotify?: string };
      artists: { name: string }[];
      album: { images: { url: string }[] };
    } | null;
  }[];
};

let cachedToken: { value: string; expiresAt: number } | null = null;
// Set if Spotify ever swaps our refresh token for a new one (see below).
let rotatedRefreshToken: string | null = null;

async function getAccessToken(): Promise<string | null> {
  if (cachedToken && Date.now() < cachedToken.expiresAt) return cachedToken.value;

  const id = process.env.SPOTIFY_CLIENT_ID;
  const secret = process.env.SPOTIFY_CLIENT_SECRET;
  const refresh = rotatedRefreshToken ?? process.env.SPOTIFY_REFRESH_TOKEN;
  if (!id || !secret || !refresh) return null;

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refresh }),
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as {
    access_token?: string;
    expires_in?: number;
    refresh_token?: string;
    error?: string;
  };
  if (!res.ok || !json.access_token) {
    const hint =
      json.error === "invalid_grant"
        ? " — refresh token expired or revoked, run `npm run spotify:auth`"
        : json.error === "invalid_client"
          ? " — check SPOTIFY_CLIENT_ID / SPOTIFY_CLIENT_SECRET"
          : "";
    console.error(`[spotify] token refresh failed: ${res.status} ${json.error ?? ""}${hint}`);
    return null;
  }
  if (json.refresh_token && json.refresh_token !== refresh) {
    // The old token is now dead. This instance can carry on with the new one,
    // but others still read the env var, so say so instead of failing quietly.
    rotatedRefreshToken = json.refresh_token;
    console.error("[spotify] refresh token was rotated; SPOTIFY_REFRESH_TOKEN is now stale");
  }
  cachedToken = {
    value: json.access_token,
    expiresAt: Date.now() + ((json.expires_in ?? 3600) - 60) * 1000,
  };
  return cachedToken.value;
}

const PAGE = 50; // the most Spotify returns at once
const MAX_SONGS = 1000;

// Throws on failure, so that a bad response is never cached.
async function fetchLikedSongs(): Promise<Song[]> {
  const token = await getAccessToken();
  if (!token) throw new Error("no access token");

  const getPage = async (offset: number) => {
    const res = await fetch(`${LIKED_URL}?limit=${PAGE}&offset=${offset}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) {
      if (res.status === 401) cachedToken = null;
      throw new Error(`liked songs request returned ${res.status}`);
    }
    return (await res.json()) as LikedPage;
  };

  const pages = [await getPage(0)];
  for (let offset = PAGE; offset < Math.min(pages[0].total, MAX_SONGS); offset += PAGE) {
    pages.push(await getPage(offset));
  }
  return pages.flatMap((page) =>
    page.items.flatMap(({ track: t }) =>
      // local files have no Spotify page to link to
      t?.external_urls.spotify
        ? [
            {
              title: t.name,
              artist: t.artists.map((a) => a.name).join(", "),
              // Largest first; the middle one (300px) is plenty.
              albumArt: t.album.images[1]?.url ?? t.album.images[0]?.url ?? null,
              url: t.external_urls.spotify,
              durationMs: t.duration_ms,
            },
          ]
        : [],
    ),
  );
}

const getLikedSongs = unstable_cache(fetchLikedSongs, ["spotify-liked-songs"], { revalidate: 3600 });

/** Up to `count` liked songs in random order, or none if Spotify is unavailable. */
export async function getShuffledLikedSongs(count: number): Promise<Song[]> {
  try {
    const songs = [...(await getLikedSongs())];
    for (let i = songs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [songs[i], songs[j]] = [songs[j], songs[i]];
    }
    return songs.slice(0, count);
  } catch (err) {
    console.error("[spotify]", err instanceof Error ? err.message : err);
    return [];
  }
}
