import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MatchCard } from '../components/MatchCard';
import { Empty, Icon, SectionTitle, StarButton, TeamBadge } from '../components/ui';
import { useTournament } from '../data/TournamentContext';
import { finalRanking } from '../lib/advancement';
import { tournamentStatus } from '../lib/hub';
import { dateSpan } from '../lib/time';
import { byTime, involves, matchPhase, matchTime, teamName } from '../lib/view';

export function Home() {
  const { snap, categoryId, favorites } = useTournament();
  const t = snap.tournament;
  const base = `/t/${t.slug}`;
  const [venue, setVenue] = useState('');
  const [mine, setMine] = useState(false);
  const all = snap.matches.filter((m) => m.category_id === categoryId).sort(byTime);
  const venueOf = (fieldId: string | null) => snap.fields.find((f) => f.id === fieldId)?.venue ?? null;
  const venues = [...new Set(all.map((m) => venueOf(m.field_id)).filter((v): v is string => !!v))];
  const matches = all.filter((m) => (!venue || venueOf(m.field_id) === venue) && (!mine || involves(m, favorites)));
  const live = matches.filter((m) => m.status === 'live');
  const scheduled = matches.filter((m) => m.status === 'scheduled' && m.starts_at);
  const soon = Date.now() - 30 * 60000;
  const upcoming = (scheduled.some((m) => new Date(m.starts_at!).getTime() >= soon)
    ? scheduled.filter((m) => new Date(m.starts_at!).getTime() >= soon)
    : scheduled).slice(0, 3);
  const favTeams = snap.teams.filter((tm) => favorites.has(tm.id) && tm.category_id === categoryId);
  const podium = finalRanking(all).filter((p) => p.place <= 3);
  const status = tournamentStatus(t);

  return (
    <div>
      <div className="mt-1 flex items-end gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="heading text-[28px] leading-8">{status === 'live' ? 'Turnir uživo' : status === 'upcoming' ? 'Raspored' : 'Rezultati'}</h1>
          <p className="mt-0.5 truncate text-[14px] font-medium text-muted">
            {categoryTitle(snap.categories.find((c) => c.id === categoryId))} · {dateSpan(t.start_date, t.end_date)}
            {t.place ? ` · ${t.place}` : ''}
          </p>
        </div>
      </div>

      <div className="mt-3 flex gap-2">
        {venues.length > 1 && (
          <label className="relative flex min-w-0 flex-1 items-center rounded-[10px] border border-line bg-paper">
            <select value={venue} onChange={(e) => setVenue(e.target.value)} aria-label="Lokacija"
              className="h-11 w-full min-w-0 appearance-none bg-transparent pl-3 pr-8 text-[14px] font-semibold">
              <option value="">Sve lokacije</option>
              {venues.map((v) => <option key={v} value={v}>{v}</option>)}
            </select>
            <Icon name="down" className="pointer-events-none absolute right-2.5 size-4" />
          </label>
        )}
        <button type="button" onClick={() => setMine((x) => !x)} aria-pressed={mine}
          className={`flex h-11 flex-1 items-center justify-center gap-1.5 rounded-[10px] border text-[14px] font-semibold ${mine ? 'border-brand bg-brand text-white' : 'border-line bg-paper'}`}>
          <Icon name={mine ? 'star-fill' : 'star'} className={`size-4 ${mine ? '' : 'text-gold'}`} /> Moje
        </button>
      </div>
      {mine && !favTeams.length && (
        <p className="mt-2 text-[13px] text-muted">Dodirni zvjezdicu uz momčad i ovdje ćeš vidjeti samo njezine utakmice.</p>
      )}

      {(live.length > 0 || status === 'live') && (
        <>
          <SectionTitle action={<Link to={`${base}/raspored`} className="text-[14px] font-semibold text-brand-soft">Sve →</Link>}>
            Uživo ({live.length})
          </SectionTitle>
          {live.length ? (
            <div className="space-y-2">{live.map((m) => <MatchCard key={m.id} match={m} />)}</div>
          ) : (
            <Empty>{upcoming[0] ? `Sljedeća utakmica u ${matchTime(snap, upcoming[0])?.split(' – ')[0] ?? ''}.` : 'Trenutno se ne igra nijedna utakmica.'}</Empty>
          )}
        </>
      )}

      {upcoming.length > 0 && (
        <>
          <SectionTitle action={<Link to={`${base}/raspored`} className="text-[14px] font-semibold text-brand-soft">Raspored →</Link>}>
            Sljedeće
          </SectionTitle>
          <div className="space-y-2">{upcoming.map((m) => <MatchCard key={m.id} match={m} />)}</div>
        </>
      )}

      {podium.length > 0 && (
        <>
          <SectionTitle>Pobjednici</SectionTitle>
          <div className="card divide-y divide-line">
            {podium.map((p) => (
              <div key={p.place} className="flex items-center gap-3 px-4 py-3">
                <span className={`display w-8 text-[26px] ${p.place === 1 ? 'text-gold' : 'text-muted'}`}>{p.place}.</span>
                <span className="font-semibold">{teamName(snap, p.teamId)}</span>
                {p.place === 1 && <Icon name="trophy" className="ml-auto size-6 text-gold" />}
              </div>
            ))}
          </div>
        </>
      )}

      {!live.length && !upcoming.length && !podium.length && (
        <div className="mt-4"><Empty>{mine ? 'Tvoje momčadi nemaju utakmica u odabiru.' : 'Nema utakmica za prikaz.'}</Empty></div>
      )}

      <SectionTitle action={<Link to={`${base}/moje`} className="text-[12px] font-bold text-white/60">Utakmice →</Link>}>
        Moje momčadi
      </SectionTitle>
      {favTeams.length ? (
        <div className="card divide-y divide-line">
          {favTeams.map((tm) => {
            const next = matches.find((m) => m.status !== 'finished' && m.status !== 'cancelled' && involves(m, new Set([tm.id])));
            return (
              <Link key={tm.id} to={`${base}/momcad/${tm.id}`} className="flex items-center gap-3 px-3.5 py-3">
                <TeamBadge name={tm.name} />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold">{tm.name}</div>
                  <div className="truncate text-[12px] text-white/60">
                    {next ? `Sljedeća: ${matchTime(snap, next) ?? matchPhase(snap, next)}` : 'Nema više zakazanih utakmica'}
                  </div>
                </div>
                <StarButton teamId={tm.id} />
              </Link>
            );
          })}
        </div>
      ) : (
        <Empty>
          Dodirni <Icon name="star" className="inline size-4 -translate-y-px text-gold" /> uz momčad i ovdje ćeš vidjeti njezine utakmice.
        </Empty>
      )}

      <FooterLinks />
    </div>
  );
}

/** '2016. godište' ili naziv kategorije kakav jest. */
export function categoryTitle(c: { name: string; birth_year: number | null } | undefined): string {
  if (!c) return '';
  return c.birth_year && /^\d{4}\.?$/.test(c.name.trim()) ? `${c.name} godište` : c.name;
}

export function FooterLinks() {
  const { snap, session } = useTournament();
  const base = `/t/${snap.tournament.slug}`;
  return (
    <div className="mt-10 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12px] font-semibold text-white/45">
      <Link to={`${base}/upute`}>Kako koristiti</Link>
      <Link to={`${base}/info`}>O turniru</Link>
      <Link to={`${base}/poredak`}>Konačni poredak</Link>
      {!session && <Link to={`${base}/prijava`}>Prijava</Link>}
    </div>
  );
}
