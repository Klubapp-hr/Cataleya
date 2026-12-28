import { Link } from 'react-router-dom';
import { useTournament } from '../data/TournamentContext';
import { matchOutcome } from '../lib/advancement';
import { dayLabel } from '../lib/time';
import type { Match } from '../lib/types';
import { hasScore, matchDay, matchPhase, matchTime, sideLabel, type SideLabel } from '../lib/view';
import { LiveBadge, StarButton, TeamBadge } from './ui';

/**
 * Utakmica na travnjaku: jedna velika brojka (rezultat ili početak), a sve ostalo je tiho.
 * Isti prikaz na početnoj turnira i na stranici utakmice.
 */
export function GlavnaUtakmica({ match: m, zvjezdice = false }: { match: Match; zvjezdice?: boolean }) {
  const { snap } = useTournament();
  const day = matchDay(snap, m);
  const start = matchTime(snap, m)?.split(' – ')[0];
  const o = matchOutcome(m);
  const scored = hasScore(m) && m.status !== 'scheduled';
  const sides = (['home', 'away'] as const).map((s) => ({
    label: sideLabel(snap, m, s), id: s === 'home' ? m.home_team_id : m.away_team_id,
  }));

  return (
    <div className="text-center">
      <div className="flex min-h-6 items-center justify-center gap-2 text-t2 font-medium text-muted">
        {m.status === 'live' && <LiveBadge />}
        {m.status === 'finished' && <span className="font-semibold text-white">Kraj</span>}
        {m.status === 'cancelled' && <span className="font-semibold text-white">Otkazano</span>}
        <span>{matchPhase(snap, m)}</span>
      </div>
      <div className="mt-4 grid grid-cols-[64px_1fr_64px] items-center gap-2">
        <Grb {...sides[0]} />
        <div className={`glavna-brojka ${scored && `${m.home_score}${m.away_score}`.length < 3 ? '' : 'vrijeme'}`}>
          {scored
            ? <><span className="sr-only">Rezultat </span>{m.home_score}<span className="glavna-crta">:</span>{m.away_score}</>
            : start ?? <span className="text-t5">Uskoro</span>}
        </div>
        <Grb {...sides[1]} />
      </div>
      {m.home_penalties != null && (
        <p className="mt-2 text-t2 font-semibold">Jedanaesterci {m.home_penalties}:{m.away_penalties}</p>
      )}
      <div className="mt-4 grid grid-cols-2 gap-4">
        {sides.map((s, i) => (
          <div key={i} className={`min-w-0 ${i ? 'text-right' : 'text-left'}`}>
            <Naziv {...s} winner={!!s.id && o?.winner === s.id} loser={!!s.id && o?.loser === s.id} veza={zvjezdice} />
            {zvjezdice && s.id && <StarButton teamId={s.id} className={`mt-1 ${i ? 'ml-auto -mr-2' : '-ml-2'}`} />}
          </div>
        ))}
      </div>
      {!scored && day && <p className="mt-2 text-t2 text-muted">{dayLabel(day)}</p>}
    </div>
  );
}

function Grb({ label, id }: { label: SideLabel; id: string | null }) {
  return label.known
    ? <TeamBadge name={label.name} teamId={id} size="size-16" className="bg-paper p-2 text-t4" />
    : <span className="size-16 rounded-full border-2 border-dashed border-line" />;
}

function Naziv({ label, id, winner, loser, veza }: { label: SideLabel; id: string | null; winner: boolean; loser: boolean; veza: boolean }) {
  const { snap } = useTournament();
  const cls = `block text-t3 leading-6 break-words ${label.known ? 'font-semibold' : 'text-muted'} ${winner ? 'underline decoration-gold decoration-2 underline-offset-4' : ''} ${loser ? 'text-muted' : ''}`;
  return (
    <>
      {veza && id ? <Link to={`/t/${snap.tournament.slug}/momcad/${id}`} className={cls}>{label.name}</Link> : <span className={cls}>{label.name}</span>}
      {label.provisional && <span className="block text-t2 text-muted">Privremeno: {label.provisional}</span>}
    </>
  );
}
