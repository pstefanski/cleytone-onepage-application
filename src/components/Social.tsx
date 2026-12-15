import site from "@/config/site.json";
import { asset, formatDate } from "@/lib/data";
import type { FacebookPost, InstagramPost } from "@/lib/types";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { faFacebookF, faInstagram } from "@fortawesome/free-brands-svg-icons";
import { faArrowRight, faBullhorn, faVideo } from "@fortawesome/free-solid-svg-icons";
import Section, { EmptyState } from "./Section";

type Props = { instagram: InstagramPost[]; facebook: FacebookPost[] };

export default function Social({ instagram, facebook }: Props) {
  return (
    <Section id="actus" kicker="Réseaux" icon={faBullhorn} title="Les actus" background={site.backgrounds.actus}>
      <div className="grid grid-cols-1 gap-14 lg:grid-cols-[1.4fr_1fr]">
        {/* Instagram */}
        <div className="min-w-0">
          <SubHeading label="Instagram" icon={faInstagram} href={site.links.instagram} />
          {instagram.length === 0 ? (
            <EmptyState href={site.links.instagram} label="Suivez-nous sur Instagram" />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {instagram.map((p) => (
                <a
                  key={p.id}
                  href={p.permalink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative aspect-square overflow-hidden rounded-xl bg-ink"
                >
                  {p.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={asset(p.image)}
                      alt={p.caption.slice(0, 120)}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 flex items-end bg-gradient-to-t from-ink/90 via-ink/30 to-transparent p-3 opacity-0 transition group-hover:opacity-100">
                    <p className="line-clamp-3 text-xs leading-snug">{p.caption}</p>
                  </div>
                  {p.mediaType === "VIDEO" && (
                    <span className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-ink/70 px-2 py-0.5 text-[10px] font-semibold uppercase">
                      <FontAwesomeIcon icon={faVideo} />
                      Vidéo
                    </span>
                  )}
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Facebook */}
        <div className="min-w-0">
          <SubHeading label="Facebook" icon={faFacebookF} href={site.links.facebook} />
          {facebook.length === 0 ? (
            <EmptyState href={site.links.facebook} label="Rejoignez-nous sur Facebook" />
          ) : (
            <div className="space-y-4">
              {facebook.map((p) => (
                <a
                  key={p.id}
                  href={p.permalink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex gap-4 rounded-xl bg-ink/70 p-4 backdrop-blur-sm transition hover:ring-1 hover:ring-accent"
                >
                  {p.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={asset(p.image)}
                      alt=""
                      loading="lazy"
                      className="h-20 w-20 shrink-0 rounded-lg object-cover"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs text-muted">{formatDate(p.timestamp)}</p>
                    {p.message && (
                      <p className="mt-1 line-clamp-3 text-sm leading-relaxed [overflow-wrap:anywhere]">{p.message}</p>
                    )}
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}

function SubHeading({ label, icon, href }: { label: string; icon: IconDefinition; href: string }) {
  return (
    <div className="mb-5 flex items-center justify-between">
      <h3 className="flex items-center gap-3 font-display text-xl font-bold uppercase sm:text-2xl">
        <FontAwesomeIcon icon={icon} className="text-accent" />
        {label}
      </h3>
      <a href={href} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-2 text-sm text-muted hover:text-paper">
        Suivre
        <FontAwesomeIcon icon={faArrowRight} className="text-xs transition group-hover:translate-x-1" />
      </a>
    </div>
  );
}
