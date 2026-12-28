import { useState } from 'react';
import { InstagramSheet } from '../components/InstagramImages';
import { activeSponsors, useContent } from '../data/content';
import { matchImage } from '../lib/shareImage';
import { Link, useParams } from 'react-router-dom';
import { absoluteUrl, ShareButton } from '../components/Share';
import { GlavnaUtakmica } from '../components/GlavnaUtakmica';
import { MatchCard } from '../components/MatchCard';
import { grbMomcadi, Podaci, Podatak, Scena } from '../components/Scena';
import { Empty, Icon, SectionTitle } from '../components/ui';
import { useTournament } from '../data/TournamentContext';
import { dayShort } from '../lib/time';
import { byTime, hasScore, matchDay, matchMinutes, matchPhase, matchTime, sideLabel } from '../lib/view';

export function MatchPage() {
  const { id } = useParams();
  const { snap, session } = useTournament();
  const [post, setPost] = useState(false);
  const content = useContent();
  const m = snap.matches.find((x) => x.id === id);
  const base = `/t/${snap.tournament.slug}`;
  if (!m) return <Empty>Utakmica ne postoji.</Empty>;

  const home = sideLabel(snap, m, 'home');
  const away = sideLabel(snap, m, 'away');
  const field = snap.fields.find((f) => f.id === m.field_id);
  const day = matchDay(snap, m);
  const kartoni = m.home_yellow + m.home_red + m.away_yellow + m.away_red > 0;
  const canEdit = session && (session.role !== 'field' || session.fieldId === m.field_id);
  const skupina = m.group_id ? snap.matches.filter((x) => x.group_id === m.group_id && x.id !== m.id).sort(byTime) : [];

  return (
    <div>
      <Scena cover={snap.tournament.cover_path} grbovi={[grbMomcadi(snap, m.home_team_id), grbMomcadi(snap, m.away_team_id)]}
        svjetlo={m.status === 'live' ? 'uzivo' : m.status === 'scheduled' ? 'najava' : 'kraj'}>
        <BackLink />
        <h1 className="sr-only">{home.name} – {away.name}</h1>
        <GlavnaUtakmica match={m} zvjezdice />
        <Podaci>
          <Podatak naziv="Teren">
            {field?.maps_url
              ? <a href={field.maps_url} target="_blank" rel="noreferrer" className="underline underline-offset-4">{field.name}</a>
              : field?.name ?? 'Još nije određen'}
          </Podatak>
          <Podatak naziv="Mjesto">{field?.venue ?? snap.tournament.place ?? 'Još nije određeno'}</Podatak>
          {kartoni
            ? <Podatak naziv="Kartoni">{cardText(m.home_yellow, m.home_red)} : {cardText(m.away_yellow, m.away_red)}</Podatak>
            : <Podatak naziv={hasScore(m) && day ? 'Termin' : 'Trajanje'}>{hasScore(m) && day ? `${dayShort(day)} u ${matchTime(snap, m)?.split(' – ')[0]}` : `${matchMinutes(snap, m)} min`}</Podatak>}
        </Podaci>
      </Scena>

      <ShareButton
        className="mt-4"
        title={`${home.name} – ${away.name}`}
        text={`${snap.tournament.name}: ${home.name} – ${away.name}${hasScore(m) ? ` ${m.home_score}:${m.away_score}` : ''}`}
        url={absoluteUrl(`${base}/utakmica/${m.id}`)}
      />

      {hasScore(m) && (
        <button type="button" onClick={() => setPost(true)}
          className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-paper text-t2 font-semibold ring-1 ring-line">
          <Icon name="image" className="size-4" /> Slika rezultata za Instagram
        </button>
      )}
      {post && (
        <InstagramSheet title="Slika rezultata" fileBase={`cataleya-${(m.code ?? 'utakmica').toLowerCase()}-${m.id.slice(0, 6)}`}
          make={async () => [await matchImage(snap, m, content ? activeSponsors(content) : [])]} onClose={() => setPost(false)} />
      )}

      {canEdit && (
        <Link to={`${base}/zapisnik/${m.id}`} className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white/8 text-t2 font-bold ring-1 ring-white/12">
          <Icon name="whistle" className="size-4" /> Upiši rezultat
        </Link>
      )}

      {skupina.length > 0 && (
        <>
          <SectionTitle>{matchPhase(snap, m)}</SectionTitle>
          <div className="space-y-2">{skupina.map((x) => <MatchCard key={x.id} match={x} showPhase={false} />)}</div>
        </>
      )}
    </div>
  );
}

export function BackLink() {
  return (
    <button type="button" onClick={() => history.back()} className="-ml-2 mb-2 inline-flex h-10 items-center gap-1 text-t2 font-bold text-muted">
      <Icon name="back" className="size-4" /> Natrag
    </button>
  );
}

function cardText(yellow: number, red: number): string {
  const parts = [yellow ? `${yellow} ž` : '', red ? `${red} c` : ''].filter(Boolean);
  return parts.join(' ') || '0';
}
