import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GlavnaUtakmica } from '../components/GlavnaUtakmica';
import { grbMomcadi, Scena } from '../components/Scena';
import { MatchCard } from '../components/MatchCard';
import { Empty, Icon, SectionTitle, StarButton, TeamBadge } from '../components/ui';
import { useTournament } from '../data/TournamentContext';
import { finalRanking } from '../lib/advancement';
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
    : scheduled).slice(0, 4);
  const favTeams = snap.teams.filter((tm) => favorites.has(tm.id) && tm.category_id === categoryId);
  const podium = finalRanking(all).filter((p) => p.place <= 3);
  const prvak = podium.find((p) => p.place === 1);
  // Jedna utakmica koju treba vidjeti prvu: uživo (najprije moja momčad), inače sljedeća.
  const glavna = [...live].sort((a, b) => Number(involves(b, favorites)) - Number(involves(a, favorites)))[0] ?? upcoming[0] ?? null;
  const ostaleUzivo = live.filter((m) => m !== glavna);
  const ostaleSljedece = upcoming.filter((m) => m !== glavna).slice(0, 3);

  return (
    <div>
      <Scena cover={t.cover_path} svjetlo={glavna?.status === 'live' ? 'uzivo' : glavna ? 'najava' : 'kraj'}
        grbovi={glavna ? [grbMomcadi(snap, glavna.home_team_id), grbMomcadi(snap, glavna.away_team_id)] : undefined}>
        <h1 className="heading text-t4">{glavna?.status === 'live' ? 'Upravo se igra' : glavna ? (new Date(glavna.starts_at!).getTime() >= soon ? 'Sljedeća utakmica' : 'Rezultat još nije upisan') : prvak ? 'Pobjednik turnira' : 'Rezultati'}</h1>
        <p className="mt-1 text-t2 text-muted">
          {categoryTitle(snap.categories.find((c) => c.id === categoryId))} · {dateSpan(t.start_date, t.end_date)}{t.place ? ` · ${t.place}` : ''}
        </p>
        {glavna ? (
          <Link to={`${base}/utakmica/${glavna.id}`} className="staklo mt-6 block p-4">
            <GlavnaUtakmica match={glavna} />
          </Link>
        ) : prvak ? (
          <Link to={`${base}/momcad/${prvak.teamId}`} className="staklo mt-6 flex items-center gap-4 p-4">
            <TeamBadge name={teamName(snap, prvak.teamId) ?? '?'} teamId={prvak.teamId} size="size-16" className="bg-paper p-2 text-t4" />
            <span className="heading min-w-0 flex-1 text-t5">{teamName(snap, prvak.teamId)}</span>
            <Icon name="trophy" className="size-8 shrink-0 text-gold" />
          </Link>
        ) : null}
      </Scena>

      <div className="mt-4 flex gap-2">
        {venues.length > 1 && (
          <label className="relative flex min-w-0 flex-1 items-center rounded-lg border border-line bg-paper">
            <select value={venue} onChange={(e) => setVenue(e.target.value)} aria-label="Lokacija"
              className="h-12 w-full min-w-0 appearance-none bg-transparent pl-4 pr-8 text-t2 font-semibold">
              <option value="">Sve lokacije</option>
              {venues.map((v) => <option key={v} value={v}>{v}</option>)}
            </select>
            <Icon name="down" className="pointer-events-none absolute right-2.5 size-4" />
          </label>
        )}
        <button type="button" onClick={() => setMine((x) => !x)} aria-pressed={mine}
          className={`flex h-12 flex-1 items-center justify-center gap-2 rounded-lg border text-t2 font-semibold ${mine ? 'border-brand bg-brand text-white' : 'border-line bg-paper'}`}>
          <Icon name={mine ? 'star-fill' : 'star'} className={`size-4 ${mine ? '' : 'text-gold'}`} /> Moje
        </button>
      </div>
      {mine && !favTeams.length && (
        <p className="mt-2 text-t2 text-muted">Dodirni zvjezdicu uz momčad i ovdje ćeš vidjeti samo njezine utakmice.</p>
      )}

      {ostaleUzivo.length > 0 && (
        <>
          <SectionTitle action={<Link to={`${base}/raspored`} className="text-t2 font-semibold text-brand-soft">Sve →</Link>}>Uživo i na drugim terenima</SectionTitle>
          <div className="space-y-2">{ostaleUzivo.map((m) => <MatchCard key={m.id} match={m} />)}</div>
        </>
      )}

      {ostaleSljedece.length > 0 && (
        <>
          <SectionTitle action={<Link to={`${base}/raspored`} className="text-t2 font-semibold text-brand-soft">Raspored →</Link>}>Sljedeće</SectionTitle>
          <div className="space-y-2">{ostaleSljedece.map((m) => <MatchCard key={m.id} match={m} />)}</div>
        </>
      )}

      {podium.length > 0 && (
        <>
          <SectionTitle>Pobjednici</SectionTitle>
          <div className="card divide-y divide-line">
            {podium.map((p) => (
              <div key={p.place} className="flex items-center gap-2 px-4 py-4">
                <span className={`display w-8 text-t5 ${p.place === 1 ? 'text-gold' : 'text-muted'}`}>{p.place}.</span>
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

      <SectionTitle action={<Link to={`${base}/moje`} className="text-t1 font-bold text-muted">Utakmice →</Link>}>
        Moje momčadi
      </SectionTitle>
      {favTeams.length ? (
        <div className="card divide-y divide-line">
          {favTeams.map((tm) => {
            const next = matches.find((m) => m.status !== 'finished' && m.status !== 'cancelled' && involves(m, new Set([tm.id])));
            return (
              <Link key={tm.id} to={`${base}/momcad/${tm.id}`} className="flex items-center gap-2 px-4 py-4">
                <TeamBadge name={tm.name} />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold">{tm.name}</div>
                  <div className="truncate text-t1 text-muted">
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
    <div className="mt-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-t1 font-semibold text-muted">
      <Link to={`${base}/upute`}>Kako koristiti</Link>
      <Link to={`${base}/info`}>O turniru</Link>
      <Link to={`${base}/poredak`}>Konačni poredak</Link>
      {!session && <Link to={`${base}/prijava`}>Prijava</Link>}
    </div>
  );
}
