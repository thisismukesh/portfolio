"use client";

// A pretend player: a random run through my liked songs that you can pause,
// skip and rewind. Nothing here makes a sound. Clicking the card opens the song
// on Spotify.

import { useEffect, useState } from "react";
import Image from "next/image";
import type { Song } from "@/lib/spotify";
import { externalLinkProps } from "@/lib/external";
import { Marquee } from "./marquee";

const TICK_MS = 1000;
// Like most players, rewind restarts the song unless it has only just begun.
const RESTART_AFTER_MS = 3000;

const clock = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

export function SpotifyCard() {
  const [songs, setSongs] = useState<Song[] | null>(null);
  const [playing, setPlaying] = useState(true);
  const [{ index, elapsed }, setPosition] = useState({ index: 0, elapsed: 0 });

  useEffect(() => {
    let cancelled = false;
    fetch("/api/liked-songs")
      .then((res) => res.json() as Promise<{ songs: Song[] }>)
      .catch(() => ({ songs: [] }))
      .then((data) => {
        if (!cancelled) setSongs(data.songs);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const count = songs?.length ?? 0;
  const song = songs?.[index];
  const duration = song?.durationMs ?? 0;

  useEffect(() => {
    if (!playing || !duration) return;
    const timer = setInterval(() => {
      setPosition((p) =>
        p.elapsed + TICK_MS < duration
          ? { ...p, elapsed: p.elapsed + TICK_MS }
          : { index: (p.index + 1) % count, elapsed: 0 },
      );
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [playing, duration, count, index]);

  if (!songs || !song) {
    return (
      <div className="spot is-empty" aria-busy={!songs}>
        <SpotifyMark />
        {songs ? "Couldn't reach Spotify right now." : "Loading…"}
      </div>
    );
  }

  const skip = () => setPosition({ index: (index + 1) % count, elapsed: 0 });
  const rewind = () =>
    setPosition({
      index: elapsed > RESTART_AFTER_MS ? index : (index - 1 + count) % count,
      elapsed: 0,
    });
  // The songs either side are here too, invisible: their covers are ready ahead
  // of time, and whichever way you skip, one song can fade into the other.
  // Sorted, because moving an element would cut its fade short.
  const nearby = [...new Set([(index - 1 + count) % count, index, (index + 1) % count])].sort(
    (a, b) => a - b,
  );

  const art = nearby.map((i) => {
    const src = songs[i].albumArt;
    return (
      src && (
        <Image
          key={i}
          src={src}
          alt=""
          fill
          sizes="128px" // twice its size, so it stays crisp
          quality={95}
          loading="eager"
          className={i === index ? undefined : "is-off"}
        />
      )
    );
  });

  return (
    <div className="spot" role="group" aria-label="Random picks from my liked songs">
      {/* the same cover, blurred, colours the card */}
      <div className="spot-bg">{art}</div>
      <div className="spot-head">
        <div className="spot-art">{art}</div>
        <div className="spot-body">
          <div className="spot-label">From my liked songs</div>
          <div className="spot-names">
            {nearby.map((i) => (
              <div key={i} className={i === index ? undefined : "is-off"} aria-hidden={i !== index}>
                <Marquee className="spot-title" text={songs[i].title} />
                <Marquee className="spot-artist" text={songs[i].artist} />
              </div>
            ))}
          </div>
        </div>
        <SpotifyMark />
      </div>
      <a
        className="spot-link"
        href={song.url}
        aria-label={`Open ${song.title} on Spotify`}
        {...externalLinkProps(song.url)}
      />
      <div className="spot-bar">
        <span
          style={{
            transform: `scaleX(${elapsed / duration})`,
            transition: elapsed ? undefined : "transform 0.6s ease", // a quick sweep back to the start
          }}
        />
      </div>
      <div className="spot-controls">
        <span className="spot-time">{clock(elapsed)}</span>
        <button type="button" aria-label="Rewind" onClick={rewind}>
          <Glyph d="M11 6.5v11L3 12zM21 6.5v11L13 12z" />
        </button>
        <button
          type="button"
          className="spot-toggle"
          aria-label={playing ? "Pause" : "Play"}
          onClick={() => setPlaying(!playing)}
        >
          <Glyph d={playing ? "M7 5h2.5v14H7zM14.5 5H17v14h-2.5z" : "M7.5 5v14L19 12z"} />
        </button>
        <button type="button" aria-label="Skip" onClick={skip}>
          <Glyph d="M3 6.5v11l8-5.5zM13 6.5v11l8-5.5z" />
        </button>
        <span className="spot-time">-{clock(duration - elapsed)}</span>
      </div>
    </div>
  );
}

function Glyph({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

function SpotifyMark() {
  return (
    <svg className="spot-mark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
    </svg>
  );
}
