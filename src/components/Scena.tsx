import type { ReactNode } from 'react';
import { assetUrl } from '../data/source';
import type { Snapshot } from '../lib/types';

/** Svjetlo prizora: najava = predvečerje, uživo = reflektori gore, kraj = prigušeno. */
export type Svjetlo = 'najava' | 'uzivo' | 'kraj';

/**
 * Vrh glavnih ekrana: travnjak pod reflektorima preko cijele širine, ispod prozirnog zaglavlja.
 * Ako turnir ima svoju fotografiju (cover_path), ona zamjenjuje nacrtani travnjak.
 * Grbovi momčadi razliveni sa strane daju prizoru svoju boju; bez grba svijetle boje cvijeta.
 */
export function Scena({ svjetlo = 'najava', cover, grbovi, children }: {
  svjetlo?: Svjetlo; cover?: string | null; grbovi?: [string | null, string | null]; children: ReactNode;
}) {
  const slika = assetUrl(cover ?? null);
  return (
    <section className="scena" data-svjetlo={svjetlo}>
      <div className="scena-pozadina" aria-hidden>
        {slika ? <img src={slika} alt="" className="scena-foto" /> : <Travnjak />}
        {[0, 1].map((i) => (
          <span key={i} className={`scena-boja ${i ? 'desno' : 'lijevo'}`}>
            {grbovi?.[i] && <img src={grbovi[i]!} alt="" />}
          </span>
        ))}
        <span className="scena-reflektori" />
      </div>
      <div className="relative mx-auto max-w-xl px-4">{children}</div>
    </section>
  );
}

function Travnjak() {
  return (
    <div className="travnjak">
      <svg viewBox="0 0 680 1050" preserveAspectRatio="none" fill="none" stroke="#fff" strokeWidth="5">
        <rect x="20" y="20" width="640" height="1010" />
        <path d="M20 525h640" />
        <circle cx="340" cy="525" r="92" />
        <circle cx="340" cy="525" r="6" fill="#fff" />
        <path d="M138 20v165h404V20M248 20v55h184V20M138 1030V865h404v165M248 1030v-55h184v55" />
      </svg>
    </div>
  );
}

/** Tri podatka na staklu, odvojena tankom crtom. */
export function Podaci({ children }: { children: ReactNode }) {
  return <dl className="staklo mt-6 grid auto-cols-fr grid-flow-col divide-x divide-line py-4">{children}</dl>;
}

export function Podatak({ naziv, children }: { naziv: string; children: ReactNode }) {
  return (
    <div className="min-w-0 px-4">
      <dt className="text-t1 text-muted">{naziv}</dt>
      <dd className="mt-1 text-t2 font-semibold break-words">{children}</dd>
    </div>
  );
}

/** Grb momčadi ili njezina kluba; null kad ga nema. */
export function grbMomcadi(s: Snapshot, teamId: string | null): string | null {
  const team = teamId ? s.teams.find((t) => t.id === teamId) : undefined;
  const club = team?.club_id ? s.clubs.find((c) => c.id === team.club_id) : undefined;
  return assetUrl(team?.logo_path ?? club?.logo_path ?? null) ?? null;
}
