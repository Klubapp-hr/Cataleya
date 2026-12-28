import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Scena } from '../../components/Scena';
import { ClubBadge, PageTitle } from '../../components/HubLayout';
import { Empty, Icon, LiveBadge, SectionTitle } from '../../components/ui';
import { publishedNews, useContent } from '../../data/content';
import { useFollowedClubs } from '../../data/follow';
import { assetUrl, source, type HallOfFame } from '../../data/source';
import { Splash } from '../../data/TournamentContext';
import { daysUntil, groupTournaments, podiums, tournamentStatus } from '../../lib/hub';
import { currentEdition, SERIES } from '../../lib/series';
import { dateSpan } from '../../lib/time';
import type { Club, Tournament } from '../../lib/types';
import { Lightbox } from '../site/Gallery';
import { NewsCard } from '../site/News';
import { VideoPlayer } from '../site/Videos';

/**
 * Početna Cataleya Cupa: sponzori, turnir u tijeku ili sljedeći, prijenos uživo,
 * tri turnira godišnje, vijesti, galerija, moji klubovi.
 */
export function HubHome() {
  const [list, setList] = useState<Tournament[] | null>(null);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [live, setLive] = useState<Record<string, number>>({});
  const [error, setError] = useState<string | null>(null);
  const [photo, setPhoto] = useState<number | null>(null);
  const followed = useFollowedClubs();
  const content = useContent();

  useEffect(() => {
    source.listTournaments().then(setList).catch((e) => setError(e instanceof Error ? e.message : String(e)));
    source.listClubs().then(setClubs).catch(() => undefined);
    source.liveCounts().then(setLive).catch(() => undefined);
  }, []);

  if (error) return <Splash text={error} />;
  if (!list) return <Splash text="Učitavam…" />;

  const g = groupTournaments(list);
  const hero = g.live[0] ?? g.upcoming[0] ?? null;
  const mine = clubs.filter((c) => followed.has(c.id));
  const news = content ? publishedNews(content).slice(0, 3) : [];
  const liveVideo = content?.videos.find((v) => v.is_live);
  const lastVideo = content?.videos.filter((v) => !v.is_live).sort((a, b) => b.published_at.localeCompare(a.published_at))[0];
  const photos = content?.gallery.slice(0, 10) ?? [];

  return (
    <div>
      <Scena cover={hero?.cover_path} svjetlo={hero && tournamentStatus(hero) === 'live' ? 'uzivo' : 'najava'}>
        {hero ? <Hero t={hero} liveCount={live[hero.id] ?? 0} /> : <Intro />}
        <nav aria-label="Turniri" className="staklo mt-8 grid grid-cols-3 divide-x divide-line">
          {SERIES.map((s) => {
            const t = currentEdition(list, s.key);
            return (
              <Link key={s.key} to={`/turnir/${s.key}`} className="flex min-w-0 flex-col items-center px-2 py-4 text-center">
                <Icon name={s.icon} className="size-6" />
                <span className="mt-2 text-t3 font-semibold">{s.label}</span>
                <span className="text-t1 text-muted">{t ? dateSpan(t.start_date, t.end_date) : 'Uskoro'}</span>
                {t && tournamentStatus(t) === 'live' && <span className="mt-2"><LiveBadge /></span>}
              </Link>
            );
          })}
        </nav>
      </Scena>

      {liveVideo && (
        <>
          <SectionTitle>Prijenos uživo</SectionTitle>
          <VideoPlayer v={liveVideo} />
        </>
      )}

      {news.length > 0 && (
        <>
          <SectionTitle action={<Link to="/vijesti" className="text-t1 font-bold text-muted">Sve →</Link>}>Vijesti</SectionTitle>
          <div className="space-y-4">
            {news.map((n, i) => <NewsCard key={n.id} n={n} big={i === 0} />)}
          </div>
        </>
      )}

      {!liveVideo && lastVideo && (
        <>
          <SectionTitle action={<Link to="/video" className="text-t1 font-bold text-muted">Sve →</Link>}>Video</SectionTitle>
          <VideoPlayer v={lastVideo} />
        </>
      )}

      {photos.length > 0 && (
        <>
          <SectionTitle action={<Link to="/galerija" className="text-t1 font-bold text-muted">Sve →</Link>}>Galerija</SectionTitle>
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
            {photos.map((p, i) => (
              <button key={p.id} type="button" onClick={() => setPhoto(i)} className="h-32 w-44 shrink-0 overflow-hidden rounded-xl bg-white/10">
                <img src={assetUrl(p.image_path) ?? ''} alt={p.caption ?? ''} className="size-full object-cover" />
              </button>
            ))}
          </div>
          {photo !== null && <Lightbox list={photos} index={photo} onClose={() => setPhoto(null)} />}
        </>
      )}

      <SectionTitle action={<Link to="/klubovi" className="text-t1 font-bold text-muted">Svi klubovi →</Link>}>Moji klubovi</SectionTitle>
      {mine.length ? (
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {mine.map((c) => (
            <Link key={c.id} to={`/klub/${c.id}`} className="flex shrink-0 items-center gap-2 rounded-full bg-white/12 py-2 pl-2 pr-4 ring-1 ring-white/20">
              <ClubBadge club={c} size="size-8" />
              <span className="text-t2 font-bold">{c.name}</span>
            </Link>
          ))}
        </div>
      ) : (
        <Link to="/klubovi" className="card flex items-center gap-2 p-4">
          <Icon name="star" className="size-6 shrink-0 text-gold" />
          <span className="flex-1 text-t2 leading-snug">
            <b>Prati svoj klub</b>
            <span className="block text-t1 text-muted">Rezultati i obavijesti na svakom Cataleya Cupu, za sva godišta.</span>
          </span>
          <Icon name="back" className="size-4 rotate-180 text-muted" />
        </Link>
      )}

      {g.done.length > 0 && (
        <>
          <SectionTitle action={<Link to="/pobjednici" className="text-t1 font-bold text-muted">Pobjednici →</Link>}>Završeni turniri</SectionTitle>
          <div className="space-y-4">
            {g.done.slice(0, 4).map((t) => <TournamentRow key={t.id} t={t} live={live[t.id]} />)}
          </div>
        </>
      )}
    </div>
  );
}

function Intro() {
  return (
    <div>
      <img src="/logo.svg" alt="" className="size-16 rounded-xl bg-paper p-2" />
      <h1 className="heading mt-4 text-t6 leading-[0.92]">Cataleya<br />Cup</h1>
      <p className="mt-4 max-w-80 text-t3 text-muted">Međunarodni nogometni turnir za djecu. Raspored, rezultati uživo, tablice i ždrijeb.</p>
    </div>
  );
}

/** Jedna brojka: koliko se utakmica igra ili koliko je dana do početka. */
function Hero({ t, liveCount }: { t: Tournament; liveCount: number }) {
  const uzivo = tournamentStatus(t) === 'live';
  const days = daysUntil(t.start_date);
  const broj = uzivo ? liveCount : days;
  return (
    <Link to={`/t/${t.slug}`} className="block">
      <h1 className="heading text-t5">{t.name}</h1>
      <p className="mt-1 text-t2 text-muted">{dateSpan(t.start_date, t.end_date)}{t.place ? ` · ${t.place}` : ''}</p>
      {broj > 0 ? (
        <p className="mt-6 flex items-end gap-4">
          <span className="glavna-brojka">{broj}</span>
          <span className="pb-2 text-t3 font-semibold">{uzivo ? mnozina(broj, 'utakmica se', 'utakmice se', 'utakmica se') : mnozina(broj, 'dan', 'dana', 'dana')}<br />{uzivo ? (mnozina(broj, '1', '2', '1') === '2' ? 'igraju sada' : 'igra sada') : 'do početka'}</span>
        </p>
      ) : (
        <p className="mt-6 text-t3 font-semibold">Turnir je u tijeku</p>
      )}
      <span className="mt-6 grid h-12 place-items-center rounded-xl bg-paper text-t3 font-bold text-brand">{uzivo ? 'Prati uživo' : 'Pogledaj raspored'}</span>
    </Link>
  );
}

function mnozina(n: number, jedan: string, dva: string, pet: string): string {
  const d = n % 10, dd = n % 100;
  if (d === 1 && dd !== 11) return jedan;
  return d >= 2 && d <= 4 && (dd < 12 || dd > 14) ? dva : pet;
}

function TournamentRow({ t, live }: { t: Tournament; live?: number }) {
  return (
    <Link to={`/t/${t.slug}`} className="card flex items-center gap-2 p-4">
      <img src={assetUrl(t.logo_path) ?? '/logo.svg'} alt="" className="size-12 shrink-0 rounded-xl object-contain" />
      <div className="min-w-0 flex-1">
        <div className="truncate font-bold">{t.name}</div>
        <div className="mt-1 truncate text-t1 text-muted">{dateSpan(t.start_date, t.end_date)}{t.place ? ` · ${t.place}` : ''}</div>
      </div>
      {live ? <LiveBadge /> : <Icon name="back" className="size-4 shrink-0 rotate-180 text-muted" />}
    </Link>
  );
}

/** Pobjednici svih turnira (prva tri mjesta po godištu). */
export function Winners() {
  const [fame, setFame] = useState<HallOfFame | null>(null);
  useEffect(() => {
    source.hallOfFame().then(setFame).catch(() => setFame({ matches: [], teams: [], tournaments: [], categories: [] }));
  }, []);
  if (!fame) return <Splash text="Učitavam…" />;
  const list = podiums(fame);
  const teamName = (id: string) => fame.teams.find((t) => t.id === id)?.name ?? '';
  return (
    <div>
      <PageTitle>Pobjednici</PageTitle>
      <div className="mt-4 space-y-4">
        {list.length ? list.map((p) => (
          <Link key={p.category.id} to={`/t/${p.tournament.slug}/poredak`} className="card block p-4">
            <div className="text-t1 font-bold text-muted">{p.tournament.name} · {p.category.name}</div>
            {p.places.map((x) => (
              <div key={x.place} className="mt-2 flex items-center gap-2 text-t2">
                <span className={`heading w-6 ${x.place === 1 ? 'text-gold' : 'text-muted'}`}>{x.place}.</span>
                <span className="font-bold">{teamName(x.teamId)}</span>
                {x.place === 1 && <Icon name="trophy" className="ml-auto size-5 text-gold" />}
              </div>
            ))}
          </Link>
        )) : <Empty>Pobjednici će biti ovdje nakon prvih finala.</Empty>}
      </div>
    </div>
  );
}
