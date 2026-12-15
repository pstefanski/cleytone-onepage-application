"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlay, faXmark } from "@fortawesome/free-solid-svg-icons";
import { PLAY_REQUEST_EVENT, VIDEO_PLAY_EVENT, announceMusicPlay, type PlayRequest } from "@/lib/media";

export type Cover = { id: string; name: string; year?: string; kind?: string; image?: string | null };

/* API iFrame de Spotify : permet de changer d'album et de lancer la lecture
   sans recréer le lecteur. https://developer.spotify.com/documentation/embeds */
type Controller = {
  loadUri: (uri: string) => void;
  play: () => void;
  pause: () => void;
  destroy?: () => void;
  addListener: (event: "playback_update", cb: (e: { data: { isPaused: boolean } }) => void) => void;
};
type IFrameAPI = {
  createController: (
    el: HTMLElement,
    opts: { uri: string; width?: string | number; height?: string | number },
    cb: (c: Controller) => void,
  ) => void;
};
declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: IFrameAPI) => void;
  }
}

let apiPromise: Promise<IFrameAPI> | null = null;
function loadApi() {
  apiPromise ??= new Promise((resolve) => {
    window.onSpotifyIframeApiReady = resolve;
    const s = document.createElement("script");
    s.src = "https://open.spotify.com/embed/iframe-api/v1";
    s.async = true;
    document.body.appendChild(s);
  });
  return apiPromise;
}

const PLAYER_HEIGHT = 80; // format compact de Spotify : une seule ligne

export default function SpotifyCovers({ covers }: { covers: Cover[] }) {
  const [current, setCurrent] = useState<Cover | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const slot = useRef<HTMLDivElement>(null);
  const controller = useRef<Controller | null>(null);

  // Crée le lecteur au premier clic, puis se contente de changer d'album
  useEffect(() => {
    if (!current || !slot.current) return;
    const uri = `spotify:album:${current.id}`;
    if (controller.current) {
      announceMusicPlay();
      controller.current.loadUri(uri);
      controller.current.play();
      return;
    }
    announceMusicPlay();
    const host = document.createElement("div"); // remplacé par l'iframe, hors du contrôle de React
    slot.current.appendChild(host);
    loadApi().then((api) =>
      api.createController(host, { uri, width: "100%", height: PLAYER_HEIGHT }, (c) => {
        controller.current = c;
        // Lecture relancée depuis la barre : on prévient les vidéos.
        // Seul le passage « en pause → en lecture » compte, pour ne pas réagir
        // à une mise à jour en retard juste après une pause demandée par YouTube.
        let paused = true;
        c.addListener("playback_update", ({ data }) => {
          if (paused && !data.isPaused) announceMusicPlay();
          paused = data.isPaused;
        });
        c.play();
      }),
    );
  }, [current]);

  // Une vidéo YouTube démarre : on coupe la musique (le lecteur reste ouvert)
  useEffect(() => {
    const pause = () => controller.current?.pause();
    window.addEventListener(VIDEO_PLAY_EVENT, pause);
    return () => window.removeEventListener(VIDEO_PLAY_EVENT, pause);
  }, []);

  // Le Hero demande la lecture de la dernière sortie
  useEffect(() => {
    const onRequest = (e: Event) => {
      const { source, id } = (e as CustomEvent<PlayRequest>).detail;
      const cover = source === "spotify" && covers.find((c) => c.id === id);
      if (cover) setCurrent(cover);
    };
    window.addEventListener(PLAY_REQUEST_EVENT, onRequest);
    return () => window.removeEventListener(PLAY_REQUEST_EVENT, onRequest);
  }, [covers]);

  // Laisse le bas de page visible sous le lecteur
  const open = current !== null;
  useEffect(() => {
    document.body.style.paddingBottom = open ? `${PLAYER_HEIGHT + 24}px` : "";
  }, [open]);

  function close() {
    controller.current?.destroy?.();
    controller.current = null;
    if (slot.current) slot.current.innerHTML = "";
    setCurrent(null);
  }

  return (
    <>
      <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
        {covers.map((c) => {
          const active = current?.id === c.id;
          return (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => setCurrent(c)}
                aria-label={`Écouter ${c.name}`}
                aria-pressed={active}
                className="group block w-full text-left"
              >
                <span
                  className={`relative block aspect-square overflow-hidden rounded-xl bg-ink-soft shadow-xl ring-2 transition ${
                    active ? "ring-accent" : "ring-transparent group-hover:ring-paper/30"
                  }`}
                >
                  {c.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={c.image}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <span className="flex h-full items-center justify-center p-4 text-center font-display text-lg font-bold uppercase">
                      {c.name}
                    </span>
                  )}
                  <span
                    className={`absolute bottom-3 right-3 flex h-12 w-12 items-center justify-center rounded-full bg-accent text-ink shadow-lg transition ${
                      active ? "opacity-100" : "translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
                    }`}
                  >
                    <FontAwesomeIcon icon={faPlay} className="ml-0.5 text-lg" />
                  </span>
                </span>
                <span className="mt-3 block font-medium leading-tight">{c.name}</span>
                <span className="text-sm text-muted">
                  {[c.kind === "album" ? "Album" : c.kind === "single" ? "Single / EP" : c.kind, c.year]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* Lecteur collé en bas de l'écran. Rendu dans <body> : les animations
          de la section (transform) casseraient le position: fixed. */}
      {mounted &&
        createPortal(
          <div
            role="region"
            aria-label="Lecteur Spotify"
            hidden={!open}
            className="fixed inset-x-0 bottom-0 z-40 border-t border-paper/10 bg-ink/85 px-3 py-3 backdrop-blur-md sm:px-8"
          >
            <div className="mx-auto flex max-w-6xl items-center gap-3">
              <div ref={slot} className="min-w-0 flex-1 overflow-hidden rounded-xl [&_iframe]:block" style={{ height: PLAYER_HEIGHT }} />
              <button
                type="button"
                onClick={close}
                aria-label="Fermer le lecteur"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-paper/10 hover:text-paper"
              >
                <FontAwesomeIcon icon={faXmark} className="text-lg" />
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
