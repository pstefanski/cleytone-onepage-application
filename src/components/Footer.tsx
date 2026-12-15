import site from "@/config/site.json";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFacebookF, faInstagram, faSpotify, faYoutube } from "@fortawesome/free-brands-svg-icons";
import { faEnvelope } from "@fortawesome/free-solid-svg-icons";
import { asset } from "@/lib/data";

const socials = [
  { label: "Instagram", href: site.links.instagram, icon: faInstagram },
  { label: "Facebook", href: site.links.facebook, icon: faFacebookF },
  { label: "YouTube", href: site.links.youtube, icon: faYoutube },
  { label: "Spotify", href: site.links.spotify, icon: faSpotify },
];

export default function Footer() {
  return (
    <footer className="border-t border-paper/10 px-5 py-16 sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 md:flex-row md:items-end md:justify-between">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset(site.logo)} alt={site.name} className="h-8 w-auto sm:h-10" />
          {site.links.email && (
            <a href={`mailto:${site.links.email}`} className="mt-4 inline-flex items-center gap-2 text-muted hover:text-accent">
              <FontAwesomeIcon icon={faEnvelope} />
              {site.links.email}
            </a>
          )}
        </div>
        <ul className="flex flex-wrap gap-3">
          {socials.map((s) => (
            <li key={s.label}>
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                title={s.label}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-paper/15 text-lg text-muted transition hover:border-accent hover:bg-accent hover:text-ink"
              >
                <FontAwesomeIcon icon={s.icon} />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <p className="mx-auto mt-12 max-w-6xl text-xs text-muted/60">
        © {new Date().getFullYear()} {site.name}
      </p>
    </footer>
  );
}
