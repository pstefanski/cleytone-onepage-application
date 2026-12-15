import site from "@/config/site.json";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHeadphones, faPlay } from "@fortawesome/free-solid-svg-icons";
import { asset } from "@/lib/data";
import type { Latest } from "@/lib/types";
import LatestRelease from "./LatestRelease";

export default function Hero({ latest }: { latest: Latest | null }) {
  return (
    <section id="top" className="grain relative flex min-h-svh items-center overflow-hidden px-5 pb-16 pt-28 sm:px-8">
      {/* Photo : zoom lent à l'ouverture, puis s'éloigne quand on descend */}
      <div className="hero-scroll absolute inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={asset(site.heroImage)}
          alt=""
          fetchPriority="high"
          className="kenburns h-full w-full object-cover object-[60%_30%]"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/20" />
      <div
        aria-hidden
        className="absolute inset-0 mix-blend-soft-light"
        style={{ background: "radial-gradient(70% 60% at 85% 15%, rgba(212,115,58,.5), transparent 70%)" }}
      />

      {latest ? (
        // Une sortie à mettre en avant : pas de logo, la nouveauté en grand
        <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center">
          <h1 className="sr-only">{site.name}</h1>
          <div className="logo-in w-full">
            <LatestRelease latest={latest} />
          </div>
        </div>
      ) : (
        <div className="relative mx-auto w-full max-w-6xl self-end">
          <p className="logo-in mb-6 text-xs font-semibold uppercase tracking-[0.35em] text-accent sm:text-sm">
            {site.tagline}
          </p>
          <h1 className="logo-in">
            <span className="sr-only">{site.name}</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset(site.logo)} alt="" className="w-full max-w-4xl drop-shadow-[0_8px_40px_rgba(0,0,0,.5)]" />
          </h1>
          <div className="logo-in mt-10 flex flex-wrap gap-3">
            <a
              href="#musique"
              className="inline-flex items-center gap-2.5 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-ink transition hover:bg-paper"
            >
              <FontAwesomeIcon icon={faHeadphones} />
              Écouter
            </a>
            <a
              href="#videos"
              className="inline-flex items-center gap-2.5 rounded-full border border-paper/40 px-6 py-3 text-sm font-semibold backdrop-blur-sm transition hover:border-paper hover:bg-paper hover:text-ink"
            >
              <FontAwesomeIcon icon={faPlay} className="text-xs" />
              Voir les clips
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
