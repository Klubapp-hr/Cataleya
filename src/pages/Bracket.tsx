import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MatchCard } from '../components/MatchCard';
import { Empty, Icon, LiveBadge, SectionTitle, StatusPill, TeamBadge } from '../components/ui';
import { useTournament } from '../data/TournamentContext';
import { finalRanking, matchOutcome } from '../lib/advancement';
import type { Match, MatchStage } from '../lib/types';
import { byTime, fieldName, matchTime, sideLabel, STAGE_LABEL, teamName } from '../lib/view';

const ROUNDS: MatchStage[] = ['round_of_16', 'quarterfinal', 'semifinal', 'final'];

export function Bracket() {
  const { snap, categoryId } = useTournament();
  const ko = snap.matches.filter((m) => m.category_id === categoryId && m.stage !== 'group').sort(byTime);
  const brackets = [...new Set(ko.map((m) => m.bracket ?? ''))].sort();
  const [bracket, setBracket] = useState<string | null>(null);
  const [stage, setStage] = useState<MatchStage | null>(null);
  if (!ko.length) {
    return <div className="mt-3"><Empty>Utakmice nastavka još nisu upisane. Organizator ih dodaje kad bude poznat raspored.</Empty></div>;
  }
  const b = bracket !== null && brackets.includes(bracket) ? bracket : brackets[0];
  const mine = ko.filter((m) => (m.bracket ?? '') === b);
  const rounds = ROUNDS.filter((r) => mine.some((m) => m.stage === r));
  // Zadano: prva faza koja još nije odigrana do kraja.
  const firstOpen = rounds.find((r) => mine.some((m) => m.stage === r && m.status !== 'finished')) ?? rounds[rounds.length - 1];
  const st = stage && rounds.includes(stage) ? stage : firstOpen;
  const open = mine.some((m) => (!m.home_team_id && m.home_source) || (!m.away_team_id && m.away_source));
  const third = mine.filter((m) => m.stage === 'third_place');
  const placement = mine.filter((m) => m.stage === 'placement');
  const byCode = (x: Match, y: Match) => (x.code ?? '').localeCompare(y.code ?? '', 'hr', { numeric: true });
  const list = mine.filter((m) => m.stage === st).sort(byCode);

  // Parovi koji vode u istu sljedeću utakmicu idu zajedno, s oznakom kamo vode.
  const nextOf = (m: Match) => (m.code ? ko.find((x) => x.home_source === `W:${m.code}` || x.away_source === `W:${m.code}`) ?? null : null);
  const groups: { next: Match | null; items: Match[] }[] = [];
  for (const m of list) {
    const n = nextOf(m);
    const last = groups[groups.length - 1];
    if (last && n && last.next?.id === n.id) last.items.push(m);
    else groups.push({ next: n, items: [m] });
  }

  return (
    <div>
      <h1 className="heading mt-1 text-[28px] leading-8">Ždrijeb uživo</h1>
      {brackets.length > 1 && (
        <div className="mt-3 flex gap-1 rounded-xl bg-neutral p-1" role="tablist" aria-label="Turnir">
          {brackets.map((x) => (
            <button key={x || 'none'} type="button" role="tab" aria-selected={x === b} onClick={() => { setBracket(x); setStage(null); }}
              className={`h-10 flex-1 rounded-[9px] text-[15px] font-semibold ${x === b ? 'bg-header-deep text-[#fff]' : 'text-muted'}`}>
              {x ? `${x} turnir` : 'Ždrijeb'}
            </button>
          ))}
        </div>
      )}
      {rounds.length > 0 && (
        <div className="no-scrollbar -mx-4 mt-3 flex gap-5 overflow-x-auto px-4" role="tablist" aria-label="Faza">
          {rounds.map((r) => (
            <button key={r} type="button" role="tab" aria-selected={r === st} onClick={() => setStage(r)}
              className={`flex shrink-0 flex-col gap-1.5 text-[15px] ${r === st ? 'font-semibold text-brand-soft' : 'font-medium text-muted'}`}>
              {STAGE_LABEL[r]}
              <span className={`h-[3px] rounded-full ${r === st ? 'bg-brand-soft' : 'bg-transparent'}`} />
            </button>
          ))}
        </div>
      )}
      {open && <p className="mt-3 text-[14px] text-muted">Parovi se mijenjaju dok skupine igraju.</p>}

      <div className="mt-3 space-y-3">
        {groups.map((g, i) => (
          <div key={i} className="space-y-2">
            {g.items.map((m) => <PairCard key={m.id} match={m} />)}
            {g.next && (
              <Link to={`/t/${snap.tournament.slug}/utakmica/${g.next.id}`}
                className="flex items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-brand-soft px-3 py-3 text-center text-[15px] font-semibold text-brand-soft">
                {g.items.length > 1 ? `Pobjednici ${g.items.map((x) => x.code).join(' i ')}` : `Pobjednik ${g.items[0].code}`} → {g.next.code ?? STAGE_LABEL[g.next.stage]}
                {matchTime(snap, g.next) ? <span className="font-medium">· {matchTime(snap, g.next)?.split(' – ')[0]}</span> : null}
              </Link>
            )}
          </div>
        ))}
      </div>

      {third.length > 0 && (
        <>
          <SectionTitle>Za 3. mjesto</SectionTitle>
          <div className="space-y-2">{third.map((m) => <MatchCard key={m.id} match={m} showPhase={false} />)}</div>
        </>
      )}
      {placement.length > 0 && (
        <>
          <SectionTitle>Za plasman</SectionTitle>
          <div className="space-y-2">{placement.map((m) => <MatchCard key={m.id} match={m} />)}</div>
        </>
      )}
    </div>
  );
}

/** Par u ždrijebu: oznaka, termin i teren, dva mjesta (potvrđeno, privremeno ili nepoznato). */
function PairCard({ match: m }: { match: Match }) {
  const { snap } = useTournament();
  const o = matchOutcome(m);
  const time = matchTime(snap, m)?.split(' – ')[0];
  const field = fieldName(snap, m.field_id);
  const played = m.status === 'live' || m.status === 'finished';
  return (
    <Link to={`/t/${snap.tournament.slug}/utakmica/${m.id}`} className="card block overflow-hidden pb-1.5">
      <div className="flex items-center gap-2 px-3 pb-1.5 pt-2.5">
        <span className="flex-1 text-[16px] font-semibold">{m.code ?? STAGE_LABEL[m.stage]}</span>
        {m.status === 'live' ? <LiveBadge /> : <span className="text-[14px] font-medium text-muted">{[time, field].filter(Boolean).join(' · ')}</span>}
      </div>
      <div className="space-y-1 px-1.5">
        {(['home', 'away'] as const).map((side) => {
          const id = side === 'home' ? m.home_team_id : m.away_team_id;
          const label = sideLabel(snap, m, side);
          const score = side === 'home' ? m.home_score : m.away_score;
          const won = !!o && o.winner === id;
          const lost = !!o && o.loser === id;
          const state: 'ok' | 'prov' | 'none' = label.known ? 'ok' : label.provisional ? 'prov' : 'none';
          const name = label.known ? label.name : label.provisional ?? label.name;
          const sub = label.known ? null : label.provisional ? label.name : null;
          return (
            <div key={side}
              className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 ${state === 'prov' ? 'border border-dashed border-prov-line bg-prov-bg' : ''} ${lost ? 'opacity-55' : ''}`}>
              {state === 'none' ? <span className="size-7 shrink-0 rounded-full border border-dashed border-line" /> : <TeamBadge name={name} size="size-7" />}
              <span className="min-w-0 flex-1">
                <span className={`block truncate text-[16px] leading-[21px] ${state === 'none' ? 'font-medium text-muted' : 'font-semibold'} ${won ? 'text-brand-soft' : ''}`}>{name}</span>
                {sub && <span className="block truncate text-[13px] text-muted">{sub}</span>}
              </span>
              {played && score != null ? (
                <span className={`display text-[28px] leading-8 ${won ? 'text-brand-soft' : ''}`}>{score}</span>
              ) : state === 'ok' ? <StatusPill kind="ok" /> : state === 'prov' ? <StatusPill kind="prov" /> : null}
            </div>
          );
        })}
      </div>
    </Link>
  );
}

export function FinalStandings() {
  const { snap, categoryId } = useTournament();
  const places = finalRanking(snap.matches.filter((m) => m.category_id === categoryId));
  return (
    <div>
      <SectionTitle>Konačni poredak</SectionTitle>
      {places.length === 0 ? (
        <Empty>Poredak će se pojaviti kad se odigraju utakmice za plasman.</Empty>
      ) : (
        <>
          <Podium places={places.filter((p) => p.place <= 3).map((p) => ({ place: p.place, name: teamName(snap, p.teamId) ?? '' }))} />
          <div className="card mt-4 divide-y divide-line">
            {places.map((p) => (
              <div key={`${p.place}-${p.teamId}`} className="flex items-center gap-3 px-4 py-3">
                <span className={`heading w-9 text-lg ${p.place <= 3 ? 'text-brand-soft' : 'text-white/60'}`}>{p.place}.</span>
                <TeamBadge name={teamName(snap, p.teamId) ?? '?'} />
                <span className="font-bold">{teamName(snap, p.teamId)}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function Podium({ places }: { places: { place: number; name: string }[] }) {
  if (!places.length) return null;
  const order = [2, 1, 3];
  const heights: Record<number, string> = { 1: 'h-28', 2: 'h-20', 3: 'h-14' };
  return (
    <div className="grid grid-cols-3 items-end gap-2 pt-4">
      {order.map((pl) => {
        const p = places.find((x) => x.place === pl);
        return (
          <div key={pl} className="flex flex-col items-center text-center">
            {pl === 1 && <Icon name="trophy" className="mb-1 size-8 text-gold" />}
            <span className="mb-2 line-clamp-2 min-h-8 text-[12px] font-bold leading-tight">{p?.name ?? ''}</span>
            <div className={`${heights[pl]} heading grid w-full place-items-center rounded-t-xl text-2xl ${pl === 1 ? 'bg-gold text-ink' : 'bg-white/12'}`}>
              {pl}.
            </div>
          </div>
        );
      })}
    </div>
  );
}
