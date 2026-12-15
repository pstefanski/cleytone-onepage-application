/* Les lecteurs de la page se coupent la parole : quand l'un démarre, l'autre se met en pause. */

/** Une vidéo YouTube démarre : le lecteur Spotify se met en pause. */
export const VIDEO_PLAY_EVENT = "cleytone:video-play";
/** La musique Spotify démarre : les vidéos YouTube se mettent en pause. */
export const MUSIC_PLAY_EVENT = "cleytone:music-play";

export function announceVideoPlay() {
  window.dispatchEvent(new Event(VIDEO_PLAY_EVENT));
}

export function announceMusicPlay() {
  window.dispatchEvent(new Event(MUSIC_PLAY_EVENT));
}

/** Demande à un lecteur de la page de lancer une sortie précise (bouton « Dernière sortie » du Hero). */
export const PLAY_REQUEST_EVENT = "cleytone:play-request";
export type PlayRequest = { source: "youtube" | "spotify"; id: string };

export function requestPlay(detail: PlayRequest) {
  window.dispatchEvent(new CustomEvent<PlayRequest>(PLAY_REQUEST_EVENT, { detail }));
}
