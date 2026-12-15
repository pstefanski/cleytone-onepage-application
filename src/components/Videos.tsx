import site from "@/config/site.json";
import { formatDate } from "@/lib/data";
import type { Video } from "@/lib/types";
import { faYoutube } from "@fortawesome/free-brands-svg-icons";
import Section, { EmptyState } from "./Section";
import YouTubeLite from "./YouTubeLite";

export default function Videos({ videos }: { videos: Video[] }) {
  const [first, ...rest] = videos;

  return (
    <Section
      id="videos"
      kicker="YouTube"
      icon={faYoutube}
      title="Dernières vidéos"
      action={{ href: site.links.youtube, label: "La chaîne" }}
      background={site.backgrounds.videos}
    >
      {!first ? (
        <EmptyState href={site.links.youtube} label="Toutes nos vidéos sont sur YouTube" />
      ) : (
        <div className="space-y-10">
          <figure>
            <YouTubeLite id={first.id} title={first.title} />
            <figcaption className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-display text-xl font-bold sm:text-2xl">{first.title}</span>
              <span className="text-sm text-muted">{formatDate(first.published)}</span>
            </figcaption>
          </figure>
          {rest.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((v) => (
                <figure key={v.id}>
                  <YouTubeLite id={v.id} title={v.title} />
                  <figcaption className="mt-3">
                    <p className="line-clamp-2 font-medium">{v.title}</p>
                    <p className="text-sm text-muted">{formatDate(v.published)}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      )}
    </Section>
  );
}
