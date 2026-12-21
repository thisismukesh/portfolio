// Gets a Spotify refresh token and saves it to .env.local.
//
//   npm run spotify:auth
//
// Needs SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env.local, and
// http://127.0.0.1:8888/callback as a redirect URI in the Spotify dashboard.
// Run it again every 180 days, when the refresh token expires.

import { execFile } from "node:child_process";
import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";

const ENV_FILE = fileURLToPath(new URL("../.env.local", import.meta.url));
const REDIRECT_URI = "http://127.0.0.1:8888/callback";
const SCOPE = "user-library-read";

try {
  process.loadEnvFile(ENV_FILE);
} catch {
  // No .env.local; the check below explains what's missing.
}
const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret } = process.env;
if (!id || !secret) {
  console.error("Add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET to .env.local first.");
  process.exit(1);
}

const state = randomBytes(16).toString("hex");
const authorizeUrl = `https://accounts.spotify.com/authorize?${new URLSearchParams({
  client_id: id,
  response_type: "code",
  redirect_uri: REDIRECT_URI,
  scope: SCOPE,
  state,
})}`;

async function exchange(code) {
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: REDIRECT_URI }),
  });
  const json = await res.json();
  if (!json.refresh_token) throw new Error(`Spotify said: ${json.error_description ?? json.error ?? res.status}`);
  return json.refresh_token;
}

function save(token) {
  const line = `SPOTIFY_REFRESH_TOKEN=${token}`;
  const env = readFileSync(ENV_FILE, "utf8");
  const existing = /^SPOTIFY_REFRESH_TOKEN=.*$/m;
  writeFileSync(ENV_FILE, existing.test(env) ? env.replace(existing, () => line) : `${env.trimEnd()}\n${line}\n`);
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, REDIRECT_URI);
  if (url.pathname !== "/callback" || url.searchParams.get("state") !== state) {
    res.writeHead(404).end();
    return;
  }
  let message;
  try {
    const code = url.searchParams.get("code");
    if (!code) throw new Error(`Spotify said: ${url.searchParams.get("error")}`);
    save(await exchange(code));
    message = "Saved SPOTIFY_REFRESH_TOKEN to .env.local. Now copy it to Vercel and redeploy.";
  } catch (err) {
    message = `Failed. ${err.message}`;
    process.exitCode = 1;
  }
  console.log(message);
  res.writeHead(200, { "Content-Type": "text/plain", Connection: "close" }).end(message);
  server.close();
});

server.listen(8888, "127.0.0.1", () => {
  console.log(`Approve access in your browser. If it didn't open, visit:\n\n${authorizeUrl}\n`);
  if (process.platform === "darwin") execFile("open", [authorizeUrl]);
});
