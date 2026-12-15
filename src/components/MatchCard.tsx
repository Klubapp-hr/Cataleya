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
      <div className="flex items-center gap-2 border-b border-line px-3 py-2 text-[14px] font-medium leading-[18px] text-muted">
        {live ? <LiveBadge /> : (
          <span className={`shrink-0 font-semibold tabular-nums ${done ? 'text-muted' : 'text-white'}`}>
            {done ? 'Kraj' : time?.split(' – ')[0] ?? 'Termin nije poznat'}
          </span>
        )}
        {field && <span className="min-w-0 truncate">{field}</span>}
        {m.status === 'cancelled' && <span className="ml-auto shrink-0 font-semibold text-live">Otkazano</span>}
        {showPhase && m.status !== 'cancelled' && <span className="ml-auto shrink-0 font-semibold text-brand-soft">{matchPhase(snap, m)}</span>}
      </div>
      <div className="space-y-1.5 px-3 pb-3 pt-2.5">
        <TeamRow label={home} teamId={m.home_team_id} winner={outcome?.winner === m.home_team_id} score={m.home_score} pen={m.home_penalties} show={scored} />
        <TeamRow label={away} teamId={m.away_team_id} winner={outcome?.winner === m.away_team_id} score={m.away_score} pen={m.away_penalties} show={scored} />
      </div>
    </Link>
  );
}

function TeamRow({ label, teamId, winner, score, pen, show }: {
  label: SideLabel; teamId: string | null; winner: boolean; score: number | null; pen: number | null; show: boolean;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      {label.known ? <TeamBadge name={label.name} teamId={teamId} size="size-7" /> : <span className="size-7 shrink-0 rounded-full border border-dashed border-line" />}
      <span className="min-w-0 flex-1">
        <span className={`block truncate text-[16px] leading-[21px] ${label.known ? 'font-semibold' : 'font-medium text-muted'}`}>{label.name}</span>
        {label.provisional && (
          <span className="flex items-center gap-1 truncate text-[13px] font-semibold text-prov">
            <Icon name="clock" className="size-3.5 shrink-0" />
            {label.provisional} · privremeno
          </span>
        )}
      </span>
      {teamId && <StarButton teamId={teamId} className="-my-1 size-8" />}
      <span className="flex w-10 shrink-0 items-baseline justify-end gap-1">
        {show && pen != null && <span className="text-[12px] font-semibold text-muted">({pen})</span>}
        <span className={`display text-[30px] leading-8 ${show ? (winner ? 'text-brand-soft' : 'text-white') : 'text-muted'}`}>{show ? score : '–'}</span>
      </span>
    </div>
  );
}
