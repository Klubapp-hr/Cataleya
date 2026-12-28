import { Link } from 'react-router-dom';
import { useTournament } from '../data/TournamentContext';
import type { Match } from '../lib/types';
import { matchOutcome } from '../lib/advancement';
import { fieldName, hasScore, matchPhase, matchTime, sideLabel, type SideLabel } from '../lib/view';
import { Icon, LiveBadge, StarButton, TeamBadge } from './ui';

/**
 * Kartica utakmice (dizajn iz Figme): gore stanje ili vrijeme, teren i skupina,
 * dolje dvije momčadi s rezultatom velikim brojkama.
 */
export function MatchCard({ match: m, showPhase = true }: { match: Match; showPhase?: boolean }) {
  const { snap, favorites } = useTournament();
  const home = sideLabel(snap, m, 'home');
  const away = sideLabel(snap, m, 'away');
  const time = matchTime(snap, m);
  const field = fieldName(snap, m.field_id);
  const scored = hasScore(m);
  const outcome = matchOutcome(m);
  const live = m.status === 'live';
  const done = m.status === 'finished';
  const fav = (m.home_team_id && favorites.has(m.home_team_id)) || (m.away_team_id && favorites.has(m.away_team_id));

  return (
    <Link
      to={`/t/${snap.tournament.slug}/utakmica/${m.id}`}
      className={`card block overflow-hidden transition active:scale-[0.99] ${fav ? 'ring-1 ring-brand/40' : ''}`}
    >
      <div className="flex items-center gap-2 border-b border-line px-4 py-2 text-t2 font-medium text-muted">
        {live && <LiveBadge />}
        {done && <span className="shrink-0 font-semibold text-white">Kraj</span>}
        {field && <span className="min-w-0 truncate">{field}</span>}
        {m.status === 'cancelled' && <span className="ml-auto shrink-0 font-semibold text-live">Otkazano</span>}
        {showPhase && m.status !== 'cancelled' && <span className="ml-auto shrink-0 font-semibold text-brand-soft">{matchPhase(snap, m)}</span>}
      </div>
      <div className="flex items-center gap-4 p-4">
        <div className="min-w-0 flex-1 space-y-2">
          <TeamRow label={home} teamId={m.home_team_id} winner={outcome?.winner === m.home_team_id} score={m.home_score} pen={m.home_penalties} show={scored} />
          <TeamRow label={away} teamId={m.away_team_id} winner={outcome?.winner === m.away_team_id} score={m.away_score} pen={m.away_penalties} show={scored} />
        </div>
        {!scored && (time
          ? <span className="display shrink-0 text-t5">{time.split(' – ')[0]}</span>
          : <span className="w-16 shrink-0 text-right text-t1 text-muted">Termin nije poznat</span>)}
      </div>
    </Link>
  );
}

function TeamRow({ label, teamId, winner, score, pen, show }: {
  label: SideLabel; teamId: string | null; winner: boolean; score: number | null; pen: number | null; show: boolean;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      {label.known ? <TeamBadge name={label.name} teamId={teamId} size="size-8" /> : <span className="size-8 shrink-0 rounded-full border border-dashed border-line" />}
      <span className="min-w-0 flex-1">
        <span className={`block truncate text-t3 ${label.known ? 'font-semibold' : 'font-medium text-muted'}`}>{label.name}</span>
        {label.provisional && (
          <span className="flex items-center gap-1 truncate text-t2 font-semibold text-prov">
            <Icon name="clock" className="size-4 shrink-0" />
            {label.provisional} · privremeno
          </span>
        )}
      </span>
      {teamId && <StarButton teamId={teamId} className="-my-1 size-8" />}
      {show && (
        <span className="flex shrink-0 items-baseline justify-end gap-1">
          {pen != null && <span className="text-t1 font-semibold text-muted">({pen})</span>}
          <span className={`display min-w-4 text-right text-t5 ${winner ? 'text-brand-soft' : 'text-white'}`}>{score}</span>
        </span>
      )}
    </div>
  );
}
