import site from "@/config/site.json";
import { asset } from "@/lib/data";
import { faGuitar } from "@fortawesome/free-solid-svg-icons";
import Section from "./Section";

export default function Bio() {
  return (
    <Section id="bio" kicker="Biographie" icon={faGuitar} title="Le groupe">
      <div className="grid items-center gap-12 md:grid-cols-[1.3fr_1fr]">
        <div className="space-y-5 text-lg leading-relaxed text-paper/85">
          {site.bio.map((p, i) => (
            <p key={i} className={i === 0 ? "text-xl text-paper sm:text-2xl" : ""}>
              {p}
            </p>
          ))}
        </div>

        {site.bioImage && (
          <div className="group relative mx-auto w-full max-w-sm">
            <div className="absolute -inset-3 -z-10 rotate-3 rounded-3xl bg-accent/80 transition duration-500 group-hover:rotate-6" />
            <div className="overflow-hidden rounded-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={asset(site.bioImage)}
                alt={`Les membres de ${site.name}`}
                loading="lazy"
                className="aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-105"
              />
            </div>
          </div>
        )}
      </div>

      {site.members.length > 0 && (
        <ul className="mt-20 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {site.members.map((m, i) => (
            <li key={i} className="group">
              <div className="relative overflow-hidden rounded-2xl bg-ink-soft">
                {m.photo && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={asset(m.photo)}
                    alt={m.name}
                    loading="lazy"
                    className="aspect-[4/5] w-full object-cover grayscale transition duration-700 group-hover:scale-105 group-hover:grayscale-0"
                  />
                )}
                <div className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-accent transition duration-500 group-hover:scale-x-100" />
              </div>
              <p className="mt-3 font-display text-lg font-bold leading-tight">{m.name}</p>
              <p className="text-sm text-muted">{m.role}</p>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
