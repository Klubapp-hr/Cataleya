import { describe, expect, it } from 'vitest';
import { demoSnapshot } from '../data/seed';
import { sideLabel } from './view';
import type { Snapshot } from './types';

describe('ždrijeb uživo', () => {
  it('privremeno mjesto u ždrijebu računa i rezultat utakmice u tijeku', () => {
    const s = demoSnapshot() as Snapshot;
    const ko = s.matches.find((m) => m.stage !== 'group' && !m.home_team_id && m.home_source && /^1/.test(m.home_source));
    expect(ko).toBeTruthy();
    const group = s.groups.find((g) => g.category_id === ko!.category_id && ko!.home_source!.endsWith(g.name))!;
    const games = s.matches.filter((m) => m.group_id === group.id);
    // Samo jedna utakmica skupine, i to u tijeku: domaćin vodi 3:0.
    for (const m of games) { m.status = 'scheduled'; m.home_score = m.away_score = null; }
    const live = games[0];
    live.status = 'live'; live.home_score = 3; live.away_score = 0;
    const label = sideLabel(s, ko!, 'home');
    const leader = s.teams.find((t) => t.id === live.home_team_id)!.name;
    expect(label.known).toBe(false);
    expect(label.provisional).toBe(leader);
  });
});
