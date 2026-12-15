import site from "@/config/site.json";
import { asset } from "@/lib/data";
import type { Release } from "@/lib/types";
import { faSpotify } from "@fortawesome/free-brands-svg-icons";
import Section, { EmptyState } from "./Section";
import SpotifyCovers, { type Cover } from "./SpotifyCovers";

export default function Releases({ releases }: { releases: Release[] }) {
  const covers: Cover[] = releases.map((r) => ({
    id: r.id,
    name: r.name ?? "Sortie Spotify",
    year: r.releaseDate?.slice(0, 4),
    kind: r.kind,
    image: r.image ? (r.image.startsWith("http") ? r.image : asset(r.image)) : null,
  }));

  return (
    <Section
      id="musique"
      kicker="Spotify"
      icon={faSpotify}
      title="Dernières sorties"
      action={{ href: site.links.spotify, label: "Écouter sur Spotify" }}
      background={site.backgrounds.musique}
    >
      {covers.length === 0 ? (
        <EmptyState href={site.links.spotify} label="Retrouvez toute notre musique sur Spotify" />
      ) : (
        <SpotifyCovers covers={covers} />
      )}
    </Section>
  );
}
