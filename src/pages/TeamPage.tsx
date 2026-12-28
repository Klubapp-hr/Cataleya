import { useParams } from 'react-router-dom';
import { MatchCard } from '../components/MatchCard';
import { grbMomcadi, Podaci, Podatak, Scena } from '../components/Scena';
import { absoluteUrl, ShareButton } from '../components/Share';
import { Empty, SectionTitle, StarButton, TeamBadge } from '../components/ui';
import { useTournament } from '../data/TournamentContext';
import { computeGroupTable } from '../lib/standings';
import { dayShort } from '../lib/time';
import { byTime, involves, matchDay, matchTime, teamName } from '../lib/view';
import { BackLink } from './MatchPage';

export function TeamPage() {
  const { id } = useParams();
  const { snap } = useTournament();
  const team = snap.teams.find((t) => t.id === id);
  if (!team) return <Empty>Momčad ne postoji.</Empty>;

  const matches = snap.matches.filter((m) => involves(m, new Set([team.id]))).sort(byTime);
  const gt = snap.groupTeams.find((x) => x.team_id === team.id);
  const group = snap.groups.find((g) => g.id === gt?.group_id);
  const category = snap.categories.find((c) => c.id === team.category_id);
  const row = group
    ? computeGroupTable(
      snap.groupTeams.filter((x) => x.group_id === group.id),
      snap.matches.filter((m) => m.group_id === group.id && m.stage === 'group'),
      snap.tournament,
      (tid) => teamName(snap, tid) ?? tid,
    ).rows.find((r) => r.teamId === team.id)
    : undefined;

  const sljedeca = matches.find((m) => m.status === 'scheduled' && m.starts_at);

  return (
    <div>
      <Scena cover={snap.tournament.cover_path} grbovi={[grbMomcadi(snap, team.id), grbMomcadi(snap, team.id)]}>
        <BackLink />
        <div className="flex items-center gap-4">
          <TeamBadge name={team.name} teamId={team.id} size="size-16" className="bg-paper p-2 text-t4" />
          <div className="min-w-0 flex-1">
            <h1 className="heading text-t5 break-words">{team.name}</h1>
            <p className="mt-1 text-t2 text-muted">{category?.name}{group ? ` · Skupina ${group.name}` : ''}</p>
          </div>
          <StarButton teamId={team.id} className="size-12 [&_svg]:size-8" />
        </div>
        {row && row.played > 0 ? (
          <p className="mt-6 flex items-end gap-4">
            <span className="glavna-brojka">{row.rank}.</span>
            <span className="pb-2 text-t3 font-semibold">mjesto<br />u skupini</span>
          </p>
        ) : sljedeca?.starts_at ? (
          <p className="mt-6 flex items-end gap-4">
            <span className="glavna-brojka">{matchTime(snap, sljedeca)?.split(' – ')[0]}</span>
            <span className="pb-2 text-t3 font-semibold">prva utakmica<br />{dayShort(matchDay(snap, sljedeca)!)}</span>
          </p>
        ) : null}
        {row && row.played > 0 && (
          <Podaci>
            <Podatak naziv="Bodovi">{row.points}</Podatak>
            <Podatak naziv="Golovi">{row.goalsFor}:{row.goalsAgainst}</Podatak>
            <Podatak naziv="Utakmice">{row.played}</Podatak>
          </Podaci>
        )}
      </Scena>

      <SectionTitle>Utakmice</SectionTitle>
      {matches.length ? <div className="space-y-2">{matches.map((m) => <MatchCard key={m.id} match={m} />)}</div> : <Empty>Nema utakmica.</Empty>}

      <ShareButton className="mt-6" title={team.name} text={`${team.name} na turniru ${snap.tournament.name}`} url={absoluteUrl(`/t/${snap.tournament.slug}/momcad/${team.id}`)} />
    </div>
  );
}
