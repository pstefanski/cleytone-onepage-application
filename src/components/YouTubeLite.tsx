"use client";

import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlay } from "@fortawesome/free-solid-svg-icons";
import { MUSIC_PLAY_EVENT, PLAY_REQUEST_EVENT, announceVideoPlay, type PlayRequest } from "@/lib/media";

const ORIGIN = "https://www.youtube-nocookie.com";

/** Affiche la miniature et ne charge le lecteur YouTube qu'au clic (page plus légère). */
export default function YouTubeLite({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);

  // Une fois la vidéo chargée, on écoute ses changements d'état : si elle est
  // relancée après une pause, la musique Spotify est coupée à nouveau.
  useEffect(() => {
    if (!playing) return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== ORIGIN || e.source !== frame.current?.contentWindow) return;
      let data: { event?: string; info?: unknown };
      try {
        data = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
      } catch {
        return;
      }
      const state =
        data.event === "onStateChange"
          ? data.info
          : data.event === "infoDelivery"
            ? (data.info as { playerState?: number } | null)?.playerState
            : undefined;
      if (state === 1) announceVideoPlay(); // 1 = lecture en cours
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [playing]);

  // La musique Spotify démarre : on met la vidéo en pause
  useEffect(() => {
    if (!playing) return;
    const pause = () =>
      frame.current?.contentWindow?.postMessage(
        JSON.stringify({ event: "command", func: "pauseVideo", args: [] }),
        ORIGIN,
      );
    window.addEventListener(MUSIC_PLAY_EVENT, pause);
    return () => window.removeEventListener(MUSIC_PLAY_EVENT, pause);
  }, [playing]);

  // Le Hero demande la lecture de cette vidéo
  useEffect(() => {
    const onRequest = (e: Event) => {
      const { source, id: wanted } = (e as CustomEvent<PlayRequest>).detail;
      if (source !== "youtube" || wanted !== id) return;
      announceVideoPlay();
      setPlaying(true);
    };
    window.addEventListener(PLAY_REQUEST_EVENT, onRequest);
    return () => window.removeEventListener(PLAY_REQUEST_EVENT, onRequest);
  }, [id]);

  function listen() {
    frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id, channel: "widget" }), ORIGIN);
  }

  return (
    <div className="relative aspect-video overflow-hidden rounded-xl bg-black">
      {playing ? (
        <iframe
          ref={frame}
          onLoad={listen}
          className="absolute inset-0 h-full w-full"
          src={`${ORIGIN}/embed/${id}?autoplay=1&rel=0&enablejsapi=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => {
            announceVideoPlay();
            setPlaying(true);
          }}
          aria-label={`Lire : ${title}`}
          className="group absolute inset-0 h-full w-full"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover opacity-85 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
          />
          <span className="absolute inset-0 m-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent text-ink shadow-xl transition group-hover:scale-110">
            <FontAwesomeIcon icon={faPlay} className="ml-1 text-2xl" />
          </span>
        </button>
      )}
    </div>
  );
}
