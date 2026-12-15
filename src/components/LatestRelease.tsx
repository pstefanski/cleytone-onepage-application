"use client";

import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpotify, faYoutube } from "@fortawesome/free-brands-svg-icons";
import { faArrowRight, faHeadphones, faPlay } from "@fortawesome/free-solid-svg-icons";
import { formatDate } from "@/lib/format";
import { requestPlay } from "@/lib/media";
import type { Latest } from "@/lib/types";

const KINDS: Record<string, string> = { album: "Album", single: "Single / EP" };

/** La sortie la plus récente, en grand au centre du Hero (visuel, puis titre et boutons dessous). Un clic descend jusqu'au lecteur et lance la lecture. */
export default function LatestRelease({ latest }: { latest: Latest }) {
  const isVideo = latest.source === "youtube";
  const label = isVideo ? "Vidéo" : (KINDS[latest.kind ?? ""] ?? "Sortie");
  // Sans JavaScript, les liens mènent quand même à la bonne section
  const target = isVideo ? "#videos" : "#musique";
  const play = () => requestPlay({ source: latest.source, id: latest.id });

  // En grand, la miniature HD de YouTube ; si elle n'existe pas, on garde la normale
  const [image, setImage] = useState(isVideo ? `https://i.ytimg.com/vi/${latest.id}/maxresdefault.jpg` : latest.image);
  const img = useRef<HTMLImageElement>(null);
  // Sans miniature HD, YouTube répond 404 (ou une petite image grise de 120 px)
  const fallback = () => {
    const el = img.current;
    if (el && el.complete && el.naturalWidth <= 120 && image !== latest.image) setImage(latest.image);
  };
  // L'image a pu échouer avant que React ne prenne la main : on vérifie au montage
  useEffect(fallback);

  return (
    <article className="flex w-full flex-col items-center gap-6 text-center sm:gap-8">
      <a
        href={target}
        onClick={play}
        aria-label={`${isVideo ? "Regarder" : "Écouter"} : ${latest.title}`}
        className={`group relative block shrink-0 overflow-hidden rounded-2xl bg-ink-soft shadow-[0_30px_80px_-20px_rgba(0,0,0,.8)] ring-1 ring-paper/15 transition hover:ring-accent ${
          isVideo
            ? // Aussi grande que possible, tout en laissant le titre et les boutons visibles à l'écran
              "aspect-video w-[min(100%,calc((100svh-22rem)*16/9))] min-w-[min(100%,20rem)]"
            : "aspect-square w-[min(100%,calc(100svh-22rem))] min-w-[min(100%,16rem)]"
        }`}
      >
        {image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt=""
            fetchPriority="high"
            ref={img}
            onError={fallback}
            onLoad={fallback}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
        )}
        <span className="absolute inset-0 bg-gradient-to-t from-ink/50 to-transparent" />
        <span className="absolute inset-0 m-auto flex h-20 w-20 items-center justify-center rounded-full bg-accent text-ink shadow-2xl transition group-hover:scale-110 sm:h-24 sm:w-24">
          <FontAwesomeIcon icon={faPlay} className="ml-1 text-3xl sm:text-4xl" />
        </span>
      </a>

      <div className="w-full min-w-0 max-w-4xl">
        <p className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-accent">
          <FontAwesomeIcon icon={isVideo ? faYoutube : faSpotify} className="text-sm" />
          Dernière sortie · {label}
        </p>
        {/* Toujours sur une ligne : un titre trop long est coupé, le texte complet reste au survol */}
        <h2 title={latest.title} className="mt-3 truncate font-display text-2xl font-bold uppercase leading-tight sm:text-3xl lg:text-4xl">
          {latest.title}
        </h2>
        <p className="mt-2 text-sm text-muted">{formatDate(latest.date)}</p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a
            href={target}
            onClick={play}
            className="inline-flex items-center gap-2.5 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-ink transition hover:bg-paper"
          >
            <FontAwesomeIcon icon={isVideo ? faPlay : faHeadphones} className={isVideo ? "text-xs" : ""} />
            {isVideo ? "Regarder" : "Écouter"}
          </a>
          <a
            href={isVideo ? "#musique" : "#videos"}
            className="inline-flex items-center gap-2.5 rounded-full border border-paper/40 px-6 py-3 text-sm font-semibold backdrop-blur-sm transition hover:border-paper hover:bg-paper hover:text-ink"
          >
            {isVideo ? "Les sorties" : "Les clips"}
            <FontAwesomeIcon icon={faArrowRight} className="text-xs" />
          </a>
        </div>
      </div>
    </article>
  );
}
