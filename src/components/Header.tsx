"use client";

import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBars, faXmark } from "@fortawesome/free-solid-svg-icons";
import site from "@/config/site.json";

const nav = [
  { href: "#bio", label: "Le groupe" },
  { href: "#musique", label: "Musique" },
  { href: "#videos", label: "Vidéos" },
  { href: "#actus", label: "Actus" },
];

// Même chemin que asset() de lib/data, qui ne peut pas être importé côté client (il lit le disque)
const logo = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${site.logo}`;

export default function Header() {
  const [open, setOpen] = useState(false);

  // Le menu mobile se ferme avec Échap, et tout seul si l'écran repasse en grand
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const wide = window.matchMedia("(min-width: 48rem)");
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-paper/10 bg-ink/70 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
        <a href="#top" className="shrink-0 transition hover:opacity-75" aria-label={`${site.name} — retour en haut`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} alt={site.name} className="h-4 w-auto sm:h-5" />
        </a>

        {/* Ordinateur : un trait accent se déploie sous l'entrée survolée */}
        <nav aria-label="Navigation principale" className="-mr-3 hidden text-sm md:flex">
          {nav.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="relative whitespace-nowrap px-3 py-1 text-muted transition-colors after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-accent after:transition-transform after:duration-300 hover:text-paper hover:after:scale-x-100 focus-visible:text-paper focus-visible:after:scale-x-100"
            >
              {l.label}
            </a>
          ))}
        </nav>

        {/* Mobile : burger */}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          className="-mr-2 flex h-10 w-10 items-center justify-center rounded-full text-lg text-paper transition hover:bg-paper/10 md:hidden"
        >
          <FontAwesomeIcon icon={open ? faXmark : faBars} />
        </button>
      </div>

      <nav
        id="menu-mobile"
        aria-label="Navigation principale"
        hidden={!open}
        className="border-t border-paper/10 bg-ink/95 md:hidden"
      >
        <ul className="mx-auto flex max-w-6xl flex-col px-5 py-3 sm:px-8">
          {nav.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                onClick={() => setOpen(false)}
                className="block py-3 font-display text-lg uppercase tracking-wide text-paper/80 transition hover:text-accent"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
