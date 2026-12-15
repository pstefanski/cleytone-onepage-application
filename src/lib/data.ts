import { readFile } from "node:fs/promises";
import type { Latest, Release, Video } from "./types";
import path from "node:path";

/** Lit src/data/<name>.json au moment du build. Fichier absent ou invalide → liste vide. */
export async function readData<T>(name: string): Promise<T[]> {
  try {
    const raw = await readFile(path.join(process.cwd(), "src/data", `${name}.json`), "utf8");
    return (JSON.parse(raw).items ?? []) as T[];
  } catch {
    return [];
  }
}

/** Préfixe un chemin de /public avec le basePath (utile sur GitHub Pages). */
export function asset(p: string) {
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${p}`;
}

export { formatDate } from "./format";

/** Repère la sortie la plus récente entre Spotify et YouTube. À date égale, la sortie Spotify l'emporte. */
export function pickLatest(releases: Release[], videos: Video[]): Latest | null {
  const time = (iso?: string) => {
    const t = iso ? new Date(iso).getTime() : NaN;
    return Number.isNaN(t) ? -Infinity : t;
  };
  const day = (iso?: string) => time(iso?.slice(0, 10)); // les sorties Spotify n'ont pas d'heure

  const release = releases.reduce<Release | undefined>((a, b) => (!a || day(b.releaseDate) > day(a.releaseDate) ? b : a), undefined);
  const video = videos.reduce<Video | undefined>((a, b) => (!a || time(b.published) > time(a.published) ? b : a), undefined);

  const releaseWins = release && (!video || day(release.releaseDate) >= day(video.published));
  if (release && releaseWins && release.releaseDate) {
    return {
      source: "spotify",
      id: release.id,
      title: release.name ?? "Sortie Spotify",
      date: release.releaseDate,
      image: release.image ? (release.image.startsWith("http") ? release.image : asset(release.image)) : null,
      kind: release.kind,
    };
  }
  if (video) {
    return {
      source: "youtube",
      id: video.id,
      title: video.title,
      date: video.published,
      image: `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`,
    };
  }
  return null;
}
