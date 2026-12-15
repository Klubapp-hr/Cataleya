import { useState } from 'react';
import { InstagramSheet } from '../components/InstagramImages';
import { Button, Chip, Empty } from '../components/ui';
import { activeSponsors, useContent } from '../data/content';
import { useTournament } from '../data/TournamentContext';
import { dayImages, matchDays, matchImage } from '../lib/shareImage';
import { localDate } from '../lib/time';
import type { Match } from '../lib/types';
import { byTime, matchPhase, sideLabel } from '../lib/view';

/** Organizator: slike za Instagram – svaka utakmica i rezultati dana (po godištu). */
export function PostsTab() {
  const { snap } = useTournament();
  const content = useContent();
  const sponsors = content ? activeSponsors(content) : [];
  const tz = snap.tournament.timezone || 'Europe/Zagreb';
  const days = matchDays(snap);
  const today = localDate(new Date().toISOString(), tz);
  const [day, setDay] = useState(days.includes(today) ? today : days[0] ?? '');
  const [cat, setCat] = useState<string>('');
  const [sheet, setSheet] = useState<{ title: string; make: () => Promise<Blob[]>; file: string } | null>(null);
  if (!days.length) return <div className="mt-4"><Empty>Kad se upiše raspored, ovdje se rade slike za Instagram.</Empty></div>;
  const cats = [...snap.categories].sort((a, b) => a.sort_order - b.sort_order);
  const list = snap.matches.filter((m) => m.starts_at && localDate(m.starts_at, tz) === day && (!cat || m.category_id === cat)).sort(byTime);
  const played = list.filter((m) => m.status === 'finished' || m.status === 'live');
  const dayName = new Intl.DateTimeFormat('hr-HR', { weekday: 'long', day: 'numeric', month: 'numeric' }).format(new Date(`${day}T12:00:00`));
  const catName = cats.find((c) => c.id === cat)?.name;
  const open = (m: Match) => setSheet({
    title: 'Slika utakmice',
    file: `cataleya-${(m.code ?? 'utakmica').toLowerCase()}-${m.id.slice(0, 6)}`,
    make: async () => [await matchImage(snap, m, sponsors)],
  });
  return (
    <div className="mt-4 space-y-4">
      <p className="text-[14px] text-muted">Slike 1080 × 1350 za Instagram objavu: rezultati dana (karusel) i svaka utakmica posebno. Grbovi i sponzori ulaze sami.</p>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        {days.map((d) => (
          <Chip key={d} active={d === day} onClick={() => setDay(d)}>
            {new Intl.DateTimeFormat('hr-HR', { weekday: 'short', day: 'numeric', month: 'numeric' }).format(new Date(`${d}T12:00:00`))}
          </Chip>
        ))}
      </div>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        <Chip active={!cat} onClick={() => setCat('')}>Sva godišta</Chip>
        {cats.map((c) => <Chip key={c.id} active={c.id === cat} onClick={() => setCat(c.id)}>{c.name}</Chip>)}
      </div>
      <Button className="w-full" disabled={!played.length} onClick={() => setSheet({
        title: 'Rezultati dana',
        file: `cataleya-rezultati-${day}${catName ? `-${catName.replace('.', '')}` : ''}`,
        make: () => dayImages(snap, played, 'Rezultati dana', [dayName, catName ? `${catName} godište` : null].filter(Boolean).join(' · '), sponsors),
      })}>
        Rezultati dana ({played.length} {played.length === 1 ? 'utakmica' : 'utakmica'})
      </Button>
      {!played.length && <p className="text-center text-[13px] text-muted">Rezultati dana mogu se napraviti kad se odigra prva utakmica.</p>}
      <div className="card divide-y divide-line">
        {list.map((m) => (
          <button key={m.id} type="button" onClick={() => open(m)} className="flex w-full items-center gap-3 px-3 py-2.5 text-left">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14px] font-semibold">{sideLabel(snap, m, 'home').name} – {sideLabel(snap, m, 'away').name}</span>
              <span className="block text-[12px] text-muted">{matchPhase(snap, m)}{m.home_score != null ? ` · ${m.home_score}:${m.away_score}` : ''}</span>
            </span>
            <span className="text-[13px] font-semibold text-brand-soft">Slika</span>
          </button>
        ))}
      </div>
      {sheet && <InstagramSheet title={sheet.title} make={sheet.make} fileBase={sheet.file} onClose={() => setSheet(null)} />}
    </div>
  );
}
