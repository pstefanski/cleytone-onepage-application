export type Video = { id: string; title: string; published: string };

export type Release = {
  id: string;
  name?: string;
  releaseDate?: string;
  kind?: string;
  /** Pochette (chemin dans /public, ou URL complète) */
  image?: string | null;
};

export type InstagramPost = {
  id: string;
  caption: string;
  permalink: string;
  timestamp: string;
  mediaType: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  image: string | null;
};

export type FacebookPost = {
  id: string;
  message: string;
  permalink: string;
  timestamp: string;
  image: string | null;
};

/** La sortie la plus récente, toutes plateformes confondues (mise en avant dans le Hero). */
export type Latest =
  | { source: "youtube"; id: string; title: string; date: string; image: string }
  | { source: "spotify"; id: string; title: string; date: string; image: string | null; kind?: string };
