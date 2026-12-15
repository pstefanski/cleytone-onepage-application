import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { asset } from "@/lib/data";

type Props = {
  id: string;
  kicker: string;
  /** Icône affichée devant le sur-titre */
  icon?: IconDefinition;
  title: string;
  action?: { href: string; label: string };
  /** Photo de fond en parallaxe (chemin dans /public) */
  background?: string;
  children: React.ReactNode;
  className?: string;
};

export default function Section({ id, kicker, icon, title, action, background, children, className = "" }: Props) {
  return (
    <section
      id={id}
      className={`relative isolate overflow-hidden px-5 py-20 sm:px-8 md:py-28 ${background ? "grain" : ""} ${className}`}
    >
      {background && (
        <div aria-hidden className="absolute inset-0 -z-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={asset(background)}
            alt=""
            loading="lazy"
            className="parallax absolute -top-[12%] left-0 h-[124%] w-full object-cover"
          />
          {/* Voile sombre : la photo reste une ambiance, le contenu reste lisible */}
          <div className="absolute inset-0 bg-ink/65" />
          <div className="absolute inset-0 bg-gradient-to-b from-ink via-transparent to-ink" />
        </div>
      )}

      <div className="mx-auto max-w-6xl">
        <div className="reveal mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-paper/15 pb-5">
          <div>
            <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-accent">
              {icon && <FontAwesomeIcon icon={icon} className="text-sm" />}
              {kicker}
            </p>
            <h2 className="font-display text-3xl font-bold uppercase leading-none sm:text-5xl">{title}</h2>
          </div>
          {action && (
            <a
              href={action.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 text-sm font-medium text-muted underline-offset-4 transition hover:text-paper hover:underline"
            >
              {action.label}
              <FontAwesomeIcon icon={faArrowRight} className="text-xs transition group-hover:translate-x-1" />
            </a>
          )}
        </div>
        <div className="reveal">{children}</div>
      </div>
    </section>
  );
}

export function EmptyState({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-between rounded-2xl border border-dashed border-paper/25 bg-ink/40 p-8 text-muted backdrop-blur-sm transition hover:border-accent hover:text-paper"
    >
      <span>{label}</span>
      <FontAwesomeIcon icon={faArrowRight} />
    </a>
  );
}
