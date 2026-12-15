// Récupère le contenu des réseaux au moment du build et l'écrit dans src/data/*.json.
// Les images Instagram/Facebook sont téléchargées dans public/media/ car leurs URL expirent.
// Une source qui échoue ne casse jamais le build : on garde le fichier précédent s'il existe.

import { readFile, writeFile, mkdir, access } from "node:fs/promises";
import path from "node:path";
import { XMLParser } from "fast-xml-parser";

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "src/data");
const MEDIA_DIR = path.join(ROOT, "public/media");
const GRAPH_VERSION = "v26.0";

const site = JSON.parse(await readFile(path.join(ROOT, "src/config/site.json"), "utf8"));
const limits = { videos: 6, releases: 6, instagram: 6, facebook: 3, ...site.limits };
const env = process.env;

// ---------- utilitaires ----------

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

async function save(name, items) {
  await mkdir(DATA_DIR, { recursive: true });
  const file = path.join(DATA_DIR, `${name}.json`);
  await writeFile(file, JSON.stringify({ updatedAt: new Date().toISOString(), items }, null, 2) + "\n");
  console.log(`  ✓ ${name} : ${items.length} élément(s)`);
}

async function keepOrEmpty(name, reason) {
  const file = path.join(DATA_DIR, `${name}.json`);
  if (await exists(file)) {
    console.warn(`  ! ${name} : ${reason} — contenu précédent conservé`);
  } else {
    console.warn(`  ! ${name} : ${reason}`);
    await save(name, []);
  }
}

async function getJson(url, init) {
  const res = await fetch(url, init);
  if (!res.ok) {
    const body = (await res.text()).slice(0, 300);
    throw new Error(`HTTP ${res.status} ${body}`);
  }
  return res.json();
}

async function download(url, folder, id) {
  if (!url) return null;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const type = res.headers.get("content-type") || "";
    const ext = type.includes("png") ? "png" : type.includes("webp") ? "webp" : "jpg";
    const dir = path.join(MEDIA_DIR, folder);
    await mkdir(dir, { recursive: true });
    const name = `${String(id).replace(/[^\w-]/g, "_")}.${ext}`;
    await writeFile(path.join(dir, name), Buffer.from(await res.arrayBuffer()));
    return `/media/${folder}/${name}`;
  } catch {
    return null;
  }
}

// ---------- YouTube (flux RSS public, aucune clé nécessaire) ----------

async function youtube() {
  const channelId = site.youtube?.channelId;
  if (!channelId) return keepOrEmpty("youtube", "youtube.channelId absent de site.json");

  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const feed = new XMLParser({ ignoreAttributes: false }).parse(await res.text()).feed;
  const entries = [].concat(feed?.entry ?? []);

  await save(
    "youtube",
    entries.slice(0, limits.videos).map((e) => ({
      id: e["yt:videoId"],
      title: String(e.title ?? ""),
      published: e.published,
    })),
  );
}

// ---------- Spotify (Web API, client credentials) ----------

async function spotify() {
  const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret } = env;
  // On tolère un identifiant copié depuis un lien de partage (« …?si=xxxx »)
  const artistId = site.spotify?.artistId?.split("?")[0];
  if (!id || !secret || !artistId) {
    return keepOrEmpty("spotify", "clés ou artistId manquants — liste manuelle de site.json utilisée");
  }

  const { access_token } = await getJson("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  const data = await getJson(
    `https://api.spotify.com/v1/artists/${artistId}/albums?include_groups=album,single&limit=20`,
    { headers: { Authorization: `Bearer ${access_token}` } },
  );

  const albums = (data.items ?? [])
    .sort((a, b) => String(b.release_date).localeCompare(String(a.release_date)))
    .slice(0, limits.releases);

  const items = [];
  for (const a of albums) {
    items.push({
      id: a.id,
      name: a.name,
      releaseDate: a.release_date,
      kind: a.album_type,
      // Pochette la plus grande (640 px), copiée en local comme les images des réseaux
      image: await download(a.images?.[0]?.url, "spotify", a.id),
    });
  }

  await save("spotify", items);
}

// ---------- Instagram (API Instagram avec connexion Instagram) ----------

async function instagram() {
  let token = env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) return keepOrEmpty("instagram", "INSTAGRAM_ACCESS_TOKEN absent");

  // Prolonge le jeton de 60 jours à chaque build (sans effet s'il a moins de 24 h).
  try {
    const r = await getJson(
      `https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${token}`,
    );
    if (r.access_token && r.access_token !== token) {
      console.warn("  ! instagram : un nouveau jeton a été émis, pensez à mettre à jour le secret");
      token = r.access_token;
    }
  } catch {
    /* pas grave : on tente quand même avec le jeton actuel */
  }

  const fields = "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp";
  const data = await getJson(
    `https://graph.instagram.com/${GRAPH_VERSION}/me/media?fields=${fields}&limit=${limits.instagram}&access_token=${token}`,
  );

  const items = [];
  for (const m of data.data ?? []) {
    const remote = m.media_type === "VIDEO" ? m.thumbnail_url : m.media_url;
    items.push({
      id: m.id,
      caption: m.caption ?? "",
      permalink: m.permalink,
      timestamp: m.timestamp,
      mediaType: m.media_type,
      image: await download(remote, "instagram", m.id),
    });
  }
  await save("instagram", items);
}

// ---------- Facebook (Graph API, publications d'une Page) ----------

async function facebook() {
  const { FACEBOOK_PAGE_ID: pageId, FACEBOOK_PAGE_ACCESS_TOKEN: token } = env;
  if (!pageId || !token) return keepOrEmpty("facebook", "FACEBOOK_PAGE_ID ou FACEBOOK_PAGE_ACCESS_TOKEN absent");

  const fields = "id,message,created_time,permalink_url,full_picture";
  const data = await getJson(
    `https://graph.facebook.com/${GRAPH_VERSION}/${pageId}/posts?fields=${fields}&limit=${limits.facebook * 2}&access_token=${token}`,
  );

  const items = [];
  for (const p of (data.data ?? []).filter((p) => p.message || p.full_picture).slice(0, limits.facebook)) {
    items.push({
      id: p.id,
      message: p.message ?? "",
      permalink: p.permalink_url,
      timestamp: p.created_time,
      image: await download(p.full_picture, "facebook", p.id),
    });
  }
  await save("facebook", items);
}

// ---------- exécution ----------

console.log("Récupération du contenu…");
const sources = { youtube, spotify, instagram, facebook };
await Promise.all(
  Object.entries(sources).map(([name, run]) =>
    run().catch((err) => keepOrEmpty(name, `échec (${err.message})`)),
  ),
);
